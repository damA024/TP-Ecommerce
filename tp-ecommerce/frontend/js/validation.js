// Ces règles sont partagées entre le formulaire et le serveur.
export const contactFields = {
  firstName: 'Prénom',
  lastName: 'Nom',
  email: 'Adresse e-mail',
  address: 'Adresse',
  city: 'Ville',
};

export function validateContact(values) {
  const contact = {};
  const errors = {};

  for (const [field, label] of Object.entries(contactFields)) {
    const value = typeof values?.[field] === 'string' ? values[field].trim() : '';

    if (!value) {
      errors[field] = `${label} est un champ obligatoire.`;
    } else if (value.length > 200) {
      errors[field] = 'La limite est de 200 caractères.';
    } else if (field === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value)) {
      errors[field] = 'Saisissez une adresse e-mail valide, par exemple nom@exemple.fr.';
    }

    contact[field] = value;
  }

  return { contact, errors };
}

export function isProductId(value) {
  return typeof value === 'string' && /^[a-f0-9]{24}$/u.test(value);
}

export function isProductList(values) {
  return Array.isArray(values) && values.length > 0 && values.every(isProductId);
}
