const HASH = __ART_HASH__;
/** Adresse d'une illustration de public/art, avec l'empreinte de son contenu (évite qu'une ancienne version reste en cache). */
export const artUrl = (file: string) => `${import.meta.env.BASE_URL}art/${file}${HASH[file] ? `?h=${HASH[file]}` : ''}`;
