require('dotenv').config();
const jwt = require('jsonwebtoken');
const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const path = require('path');
const fs = require('fs');


// FIREBASE ADMIN SDK

const {
    initializeApp,
    cert,
} = require('firebase-admin/app');

const {
    getFirestore,
} = require('firebase-admin/firestore');

const {
    getMessaging,
} = require('firebase-admin/messaging');

const serviceAccount = require('./serviceAccountKey.json');

initializeApp({

    credential: cert(serviceAccount),

});

const firestore = getFirestore();
const messaging = getMessaging();

console.log('Firebase Admin initialized successfully');



// SEND REMOTE PUSH NOTIFICATION

const listenForNotifications = () => {

    let isInitialLoad = true;

    const unsubscribe = firestore
        .collection('notifications')
        .onSnapshot(

            async (snapshot) => {

                if (isInitialLoad) {

                    isInitialLoad = false;

                    console.log(
                        'Firestore connected successfully! Listener ready.'
                    );

                    return;

                }

                for (const change of snapshot.docChanges()) {

                    if (change.type !== 'added') {

                        continue;

                    }

                    try {

                        const notification =
                            change.doc.data();

                        const {
                            userId,
                            title,
                            body,
                        } = notification;

                        console.log(
                            'New notification detected:',
                            change.doc.id
                        );

                        if (!userId || !title || !body) {

                            console.log(
                                'Notification fields are missing'
                            );

                            continue;

                        }

                        // Get FCM tokens from MSSQL

                        const result = await appPool.request()

                            .input(
                                'identity',
                                sql.NVarChar(50),
                                String(userId)
                            )

                            .query(`

                                SELECT FCMToken
                                FROM DeviceTokens

                                WHERE IdentityNumber = @identity

                            `);


                        if (result.recordset.length === 0) {

                            console.log(
                                'No device found for user:',
                                userId
                            );

                            continue;

                        }


                        // Send notification to registered devices

                        for (const device of result.recordset) {

                            try {

                                await sendPushNotification(

                                    device.FCMToken,

                                    title,

                                    body

                                );

                            } catch (error) {

                                console.error(
                                    'Device notification failed:',
                                    error.message
                                );

                            }

                        }

                    } catch (error) {

                        console.error(
                            'Notification Error:',
                            error.message
                        );

                    }

                }

            },

            (error) => {

                console.error(
                    'Firestore Listener Error:',
                    error.message
                );

            }

        );

    return unsubscribe;

};


// EXPRESS SERVER

const app = express();

app.use(cors());

app.use(express.json());

// JWT AUTHENTICATION MIDDLEWARE

const authenticateToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {

        return res.status(401).json({

            message: 'Authentication token required',

        });

    }

    const token = authHeader.split(' ')[1];

    try {

        const decoded = jwt.verify(

            token,

            process.env.JWT_SECRET,

            {
                algorithms: ['HS256'],
            }

        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({

            message: 'Invalid or expired token',

        });

    }

};




// HTTP SERVER AND SOCKET.IO

const server = http.createServer(app);

const io = new Server(server, {

    cors: {

        origin: '*',

        methods: ['GET', 'POST'],

    },

});

const connectedUsers = {};



// SOCKET.IO CONNECTION

io.on('connection', (socket) => {

    console.log(`User connected: ${socket.id}`);


    // REGISTER USER

    socket.on('register_user', (userId) => {

        connectedUsers[userId] = socket.id;

        console.log(
            `User registered: ${userId} with socket ID: ${socket.id}`
        );

        console.log(
            'Current Socket Pool:',
            connectedUsers
        );

    });


    // SEND MESSAGE

    socket.on('send_message', (data) => {

        const targetSocketId =
            connectedUsers[data.recipientId];

        if (targetSocketId) {

            io.to(targetSocketId)
                .emit('receive_message', data);

        } else {

            console.log(
                `Message failed: User ${data.recipientId} is not connected.`
            );

        }

    });


    // DISCONNECT USER

    socket.on('disconnect', () => {

        const disconnectedUserId =
            Object.keys(connectedUsers).find(

                key => connectedUsers[key] === socket.id

            );

        if (disconnectedUserId) {

            delete connectedUsers[disconnectedUserId];

            console.log(
                `User ${disconnectedUserId} removed from pool.`
            );

        }

        console.log(
            `User disconnected: ${socket.id}`
        );

    });

});



// MS SQL DATABASE CONFIGURATION

const dbConfig = {

    user: 'sa',

    password: process.env.DB_PASSWORD,

    server: 'localhost',

    database: 'my_app',

    port: 1433,

    options: {

        encrypt: true,

        trustServerCertificate: true,

    },

};


// CREATE GLOBAL CONNECTION POOL

const appPool = new sql.ConnectionPool(dbConfig);



// START BACKEND SERVER

appPool.connect().then(() => {

    console.log(
        'Connected to MS SQL Database successfully!'
    );

    const PORT = 3000;

    server.listen(PORT, '0.0.0.0', () => {

        console.log(
            `Backend & Socket.IO server running on port ${PORT}`
        );


        // START FIRESTORE NOTIFICATION LISTENER

        listenForNotifications();

        console.log(
            'Firestore notification listener started'
        );

    });

}).catch(err => {

    console.error(
        'Database connection failed at startup:',
        err
    );

});

// ==========================================
// REGISTER FCM DEVICE TOKEN API
// ==========================================

app.post(

    '/api/register-device',

    authenticateToken,

    async (req, res) => {

        try {

            const { fcmToken } = req.body;

            const identity = req.user.identity;

            if (
                typeof fcmToken !== 'string' ||
                !fcmToken.trim() ||
                fcmToken.length > 500
            ) {

                return res.status(400).json({

                    message: 'Valid FCM token required',

                });

            }

            await appPool.request()

                .input(
                    'identity',
                    sql.NVarChar(50),
                    identity
                )

                .input(
                    'fcmToken',
                    sql.NVarChar(500),
                    fcmToken
                )

                .query(`

                    MERGE dbo.DeviceTokens WITH (HOLDLOCK) AS target

                    USING (
                        SELECT @fcmToken AS FCMToken
                    ) AS source

                    ON target.FCMToken = source.FCMToken

                    WHEN MATCHED THEN

                        UPDATE SET
                            IdentityNumber = @identity,
                            UpdatedAt = GETDATE()

                    WHEN NOT MATCHED THEN

                        INSERT (
                            IdentityNumber,
                            FCMToken,
                            Platform
                        )

                        VALUES (
                            @identity,
                            @fcmToken,
                            'android'
                        );

                `);

            console.log('FCM device registered successfully');

            res.status(200).json({

                message: 'Device registered successfully',

            });

        } catch (error) {

            console.error(
                'Device registration error:',
                error.message
            );

            res.status(500).json({

                message: 'Device registration failed',

            });

        }

    }

);



// REGISTER USER API

app.post('/api/login', async (req, res) => {

    try {

        const {
            identity,
            password,
        } = req.body;

        const result = await appPool.request()

            .input(
                'identity',
                sql.NVarChar,
                identity
            )

            .input(
                'password',
                sql.NVarChar,
                password
            )

            .query(`

                SELECT * FROM Users

                WHERE [Identity] = @identity

                AND Password = @password

            `);

        if (result.recordset.length > 0) {

            const user = result.recordset[0];

            // Generate JWT authentication token

            const authToken = jwt.sign(

                {
                    identity: String(user.Identity),
                },

                process.env.JWT_SECRET,

                {
                    expiresIn: '1d',
                    algorithm: 'HS256',
                }

            );

            res.status(200).json({

                message: 'Login successful',

                authToken: authToken,

            });

        } else {

            res.status(401).json({

                message: 'Invalid credentials',

            });

        }

    } catch (err) {

        console.error('Login error:', err);

        res.status(500).send('Database error');

    }

});





// GET USERS API

app.get('/api/get-users', async (req, res) => {

    try {

        const result = await appPool.request()

            .query('SELECT * FROM Users');

        res.json(result.recordset);

    } catch (err) {

        console.error('Select error:', err);

        res.status(500).send('Database error');

    }

});


// ==========================================
// GET DEPARTMENT API
// ==========================================

app.get('/api/get-department', async (req, res) => {

    try {

        const result = await appPool.request()

            .query('SELECT * FROM department');

        res.json(result.recordset);

    } catch (err) {

        console.error('Select error:', err);

        res.status(500).send('Database error');

    }

});


// ==========================================
// ADD DEPARTMENT API
// ==========================================

app.post('/api/department', async (req, res) => {

    try {

        const { departmentName } = req.body;

        await appPool.request()

            .input(
                'departmentName',
                sql.NVarChar,
                departmentName
            )

            .query(`

                INSERT INTO department (departmentName)

                VALUES (@departmentName)

            `);

        res.status(201).json({

            message: 'department saved successfully',

        });

    } catch (err) {

        console.error(
            'Insert department error:',
            err
        );

        res.status(500).send('Database error');

    }

});


// ==========================================
// LOGIN API
// ==========================================

app.post('/api/login', async (req, res) => {

    try {

        const {
            identity,
            password,
        } = req.body;

        const result = await appPool.request()

            .input(
                'identity',
                sql.NVarChar,
                identity
            )

            .input(
                'password',
                sql.NVarChar,
                password
            )

            .query(`

                SELECT * FROM Users

                WHERE [Identity] = @identity

                AND Password = @password

            `);

        if (result.recordset.length > 0) {

            res.status(200).json({

                message: 'Login successful',

            });

        } else {

            res.status(401).json({

                message: 'invalid credentials',

            });

        }

    } catch (err) {

        console.error('Login error:', err);

        res.status(500).send('Database error');

    }

});


// ==========================================
// PORTFOLIO STATS API
// ==========================================

app.get('/api/portfolio-stats', async (req, res) => {

    try {

        const result = await appPool.request()

            .query(`

                SELECT TOP 1
                    cash_balance,
                    holding_balance

                FROM user_portfolios

                WHERE user_id = 105

            `);

        if (result.recordset.length > 0) {

            const portfolio = result.recordset[0];

            const cash = parseFloat(
                portfolio.cash_balance
            );

            const holding = parseFloat(
                portfolio.holding_balance
            );

            const total = cash + holding;

            const cashPct = total > 0

                ? ((cash / total) * 100).toFixed(0)

                : 0;

            const holdingPct = total > 0

                ? ((holding / total) * 100).toFixed(0)

                : 0;

            res.status(200).json([

                {
                    label: 'Cash',
                    value: cashPct,
                },

                {
                    label: 'Holding',
                    value: holdingPct,
                },

            ]);

        } else {

            res.status(404).json({

                message: 'Portfolio not found',

            });

        }

    } catch (err) {

        console.error(
            'Portfolio fetch error:',
            err
        );

        res.status(500).send('Database error');

    }

});


// ==========================================
// DEMO API
// ==========================================

app.get('/api/get-demo', async (req, res) => {

    try {

        const result = await appPool.request()

            .query(`

                SELECT period, value

                FROM demo

                ORDER BY id ASC

            `);

        const formattedData =
            result.recordset.map(item => ({

                x: item.period,

                y: parseFloat(item.value),

            }));

        res.status(200).json(formattedData);

    } catch (err) {

        console.error(
            'Performance fetch error:',
            err
        );

        res.status(500).send('Database error');

    }

});


// ==========================================
// PROFILE PICTURE UPLOAD CONFIGURATION
// ==========================================

const uploadDir = path.join(
    __dirname,
    'uploads'
);

if (!fs.existsSync(uploadDir)) {

    fs.mkdirSync(uploadDir);

}


// SERVE UPLOADED IMAGES

app.use(
    '/uploads',
    express.static(uploadDir)
);


// MULTER STORAGE

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, uploadDir);

    },

    filename: (req, file, cb) => {

        cb(

            null,

            Date.now() +
            path.extname(file.originalname)

        );

    },

});

const upload = multer({

    storage: storage,

});


// ==========================================
// UPLOAD PROFILE PICTURE API
// ==========================================

app.post(

    '/api/upload-profile-pic',

    upload.single('photo'),

    async (req, res) => {

        try {

            console.log(
                'Received Body:',
                req.body
            );

            console.log(
                'Received File:',
                req.file
            );

            if (!req.file) {

                return res.status(400).json({

                    message: 'No file uploaded',

                });

            }

            const protocol = req.protocol;

            const host = req.get('host');

            const imageUrl =
                `${protocol}://${host}/uploads/${req.file.filename}`;

            const { userId } = req.body;

            await appPool.request()

                .input(
                    'profilePicUrl',
                    sql.NVarChar,
                    imageUrl
                )

                .input(
                    'identity',
                    sql.NVarChar,
                    userId
                )

                .query(`

                    UPDATE Users

                    SET ProfilePicUrl = @profilePicUrl

                    WHERE [Identity] = @identity

                `);

            res.status(200).json({

                message: 'Image uploaded successfully',

                imageUrl: imageUrl,

            });

        } catch (err) {

            console.error(
                'Upload error:',
                err
            );

            res.status(500).send(
                'Database or upload error'
            );

        }

    }

);