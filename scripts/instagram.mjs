import {fetchRecipe} from './import-source.mjs';
import {importInstagram as run} from '../server/instagram.mjs';
export {instagramURL,extractInstagram} from '../server/instagram.mjs';
export function importInstagram(input,fetcher=fetchRecipe){return run(input,fetcher);}
