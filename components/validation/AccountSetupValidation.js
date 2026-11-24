
export const validateAccountSetup = (step, values) => {
  const errors = {};

  // PERSONAL SCREEN
  if (step === 0) {
    if (!values.fullName.trim()) {
      errors.fullName = 'accountFullNameRequired';
    }

    if (!/^[0-9]{10}$/.test(values.identity)) {
      errors.identity = 'accountIdentityTenDigits';
    }

    if (!values.birthDate?.trim()) {
      errors.birthDate = 'accountBirthDateRequired';
    }

    if (!values.gender) {
      errors.gender = 'accountGenderRequired';
    }
    if (!values.nationality){
      errors.nationality = 'accountNationalityRequired';
    }
  }

  // CONTACT SCREEN
  if (step === 1) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      errors.email = 'accountValidEmail';
    }

    if (!/^[0-9]{9,15}$/.test(values.mobile)) {
      errors.mobile = 'accountValidMobile';
    }

    if (!values.address.trim()) {
      errors.address = 'accountAddressRequired';
    }
  }

  // BANK SCREEN
  if (step === 2) {
    if (!values.bankName.trim()) {
      errors.bankName = 'accountBankNameRequired';
    }

    if (!values.accountNumber.trim()) {
      errors.accountNumber = 'accountNumberRequired';
    }

    
   if (values.nationality === '1' && !values.iban.trim()) {
  errors.iban = 'accountIbanRequired';
}
  }

  return errors;
};
