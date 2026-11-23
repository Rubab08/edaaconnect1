
 // Email validation
export const validateEmail = (email) => {
  if (!email) {
    return 'Email is required';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Please Enter Valid Email';
  }

  return '';
};

// Mobile number 
export const validateMobile = (mobile) => {
  if (!mobile) {
    return 'Mobile number is required';
  }

  if (!/^\d{11,}$/.test(mobile)) {
    return 'Please Enter Valid Phone Numbers';
  }

  return '';
};

// National ID / IQAMA validation
export const validateIdentity = (identity) => {
  if (!identity) {
    return 'National ID / IQAMA Required';
  }

  if (!/^\d{10,}$/.test(identity)) {
    return 'Please Enter Valid National ID';
  }

  return '';
};

// Password validation
export const validatePassword = (password) => {
  if (!password) {
    return 'Password is required';
  }

  return '';
};

// Date of birth validation
export const validateBirthDate = (values) => {

  // DOB is mandatory only when identity starts with 1
  if (values.identity.startsWith('1')) {
    if (!values.year || !values.month || !values.day) {
      return 'Please Enter Date Of Birth';
    }
  }

  return '';
};

// Terms validation
export const validateTerms = (terms) => {
  if (!terms) {
    return 'Please accept the terms';
  }

  return '';
};

export const validateRegister = (values) => {
  const errors = {};

  const emailError = validateEmail(values.email);
  const mobileError = validateMobile(values.mobile);
  const identityError = validateIdentity(values.identity);
  const passwordError = validatePassword(values.password);
  const birthDateError = validateBirthDate(values);
  const termsError = validateTerms(values.terms);

  if (emailError) errors.email = emailError;
  if (mobileError) errors.mobile = mobileError;
  if (identityError) errors.identity = identityError;
  if (passwordError) errors.password = passwordError;
  if (birthDateError) errors.birthDate = birthDateError;
  if (termsError) errors.terms = termsError;

  return errors;
};
