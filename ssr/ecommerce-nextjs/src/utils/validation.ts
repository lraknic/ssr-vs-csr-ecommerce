import * as yup from 'yup';
import { LoginDto, RegisterDto } from '../types/auth';
import { UpdateUserProfileDto, CreateUserAddressDto, ChangePasswordDto } from '../types/user';
import { CreateProductDto } from '../types/product';
import { CreateCategoryDto } from '../types/category';

const phoneRegex = /^[0-9\s+]*$/;

export const loginSchema: yup.ObjectSchema<LoginDto> = yup.object({
  email: yup
    .string()
    .required('Email je obavezan')
    .email('Unesite valjan email'),
  password: yup
    .string()
    .required('Lozinka je obavezna')
    .min(6, 'Lozinka mora imati najmanje 6 znakova')
});

export const registerSchema: yup.ObjectSchema<RegisterDto> = yup.object({
  email: yup
    .string()
    .required('Email je obavezan')
    .email('Unesite valjan email'),
  password: yup
    .string()
    .required('Lozinka je obavezna')
    .min(6, 'Lozinka mora imati najmanje 6 znakova'),
  confirmPassword: yup
    .string()
    .required('Potvrda lozinke je obavezna')
    .oneOf([yup.ref('password')], 'Lozinke se ne poklapaju'),
  firstName: yup
    .string()
    .required('Ime je obavezno')
    .max(100, 'Ime može imati maksimalno 100 znakova'),
  lastName: yup
    .string()
    .required('Prezime je obavezno')
    .max(100, 'Prezime može imati maksimalno 100 znakova'),
  phone: yup
    .string()
    .optional()
    .max(20, 'Broj telefona može imati maksimalno 20 znakova')
    .matches(phoneRegex, 'Broj telefona može sadržavati samo brojeve, razmake i znak +')
});

export const updateProfileSchema: yup.ObjectSchema<UpdateUserProfileDto> = yup.object({
  firstName: yup
    .string()
    .required('Ime je obavezno')
    .max(100, 'Ime može imati maksimalno 100 znakova'),
  lastName: yup
    .string()
    .required('Prezime je obavezno')
    .max(100, 'Prezime može imati maksimalno 100 znakova'),
  email: yup
    .string()
    .required('Email je obavezan')
    .email('Unesite valjan email'),
  phone: yup
    .string()
    .optional()
    .max(20, 'Broj telefona može imati maksimalno 20 znakova')
    .matches(phoneRegex, 'Broj telefona može sadržavati samo brojeve, razmake i znak +')
});

export const addressSchema: yup.ObjectSchema<CreateUserAddressDto> = yup.object({
  firstName: yup
    .string()
    .required('Ime je obavezno')
    .max(100, 'Ime može imati maksimalno 100 znakova'),
  lastName: yup
    .string()
    .required('Prezime je obavezno')
    .max(100, 'Prezime može imati maksimalno 100 znakova'),
  phone: yup
    .string()
    .required('Broj telefona je obavezan')
    .max(20, 'Broj telefona može imati maksimalno 20 znakova')
    .matches(phoneRegex, 'Broj telefona može sadržavati samo brojeve, razmake i znak +'),
  addressLine1: yup
    .string()
    .required('Adresa je obavezna')
    .max(255, 'Adresa može imati maksimalno 255 znakova'),
  addressLine2: yup
    .string()
    .optional()
    .max(255, 'Dodatna adresa može imati maksimalno 255 znakova'),
  city: yup
    .string()
    .required('Grad je obavezan')
    .max(100, 'Grad može imati maksimalno 100 znakova'),
  postalCode: yup
    .string()
    .required('Poštanski broj je obavezan')
    .matches(/^\d{5}$/, 'Poštanski broj mora biti broj od točno 5 brojeva'),
  country: yup
    .string()
    .required('Država je obavezna')
    .max(100, 'Država može imati maksimalno 100 znakova'),
  isDefault: yup
    .boolean()
    .required()
});

export const changePasswordSchema: yup.ObjectSchema<ChangePasswordDto> = yup.object({
  currentPassword: yup
    .string()
    .required('Trenutna lozinka je obavezna'),
  newPassword: yup
    .string()
    .required('Nova lozinka je obavezna')
    .min(6, 'Nova lozinka mora imati najmanje 6 znakova'),
  confirmNewPassword: yup
    .string()
    .required('Potvrda nove lozinke je obavezna')
    .oneOf([yup.ref('newPassword')], 'Lozinke se ne poklapaju')
});

export const productSchema: yup.ObjectSchema<CreateProductDto> = yup.object({
  categoryId: yup
    .number()
    .transform((_, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return Number(originalValue);
    })
    .required('Kategorija je obavezna')
    .min(1, 'Odaberi kategoriju'),
  name: yup
    .string()
    .required('Naziv proizvoda je obavezan')
    .max(255, 'Naziv može imati maksimalno 255 znakova'),
  description: yup
    .string()
    .optional()
    .max(1000, 'Opis može imati maksimalno 1000 znakova'),
  price: yup
    .number()
    .required('Cijena je obavezna')
    .min(0.01, 'Cijena mora biti veća od 0'),
  brand: yup
    .string()
    .optional()
    .max(100, 'Marka može imati maksimalno 100 znakova'),
  specifications: yup
    .string()
    .optional(),
  stockQuantity: yup
    .number()
    .required('Količina na skladištu je obavezna')
    .min(0, 'Količina ne može biti negativna')
    .integer('Količina mora biti cijeli broj'),
  isAvailable: yup
    .boolean()
    .required()
});

export const categorySchema: yup.ObjectSchema<CreateCategoryDto> = yup.object({
  name: yup
    .string()
    .required('Naziv kategorije je obavezan')
    .max(100, 'Naziv može imati maksimalno 100 znakova'),
  description: yup
    .string()
    .optional()
    .max(500, 'Opis može imati maksimalno 500 znakova'),
  parentCategoryId: yup
    .number()
    .transform((_, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return Number(originalValue);
    })
    .optional()
    .min(1, 'Odaberite valjanu nadkategoriju')
});