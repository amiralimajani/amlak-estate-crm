// Shared JSDoc typedefs for the Amlak frontend.
// Describes the domain models and shared UI state so editors/IDEs
// can validate usage of the modules under amlak/.

/**
 * @typedef {Object} Property
 * @property {number} id
 * @property {string} title
 * @property {string} location
 * @property {string} type        // 'apartment' | 'villa' | 'land' | 'commercial' | 'penthouse'
 * @property {string} deal        // 'buy' | 'rent'
 * @property {string} price
 * @property {number} priceNum
 * @property {number} area
 * @property {number} beds
 * @property {number} baths
 * @property {number} parking
 * @property {string} status
 * @property {string} region
 * @property {string} img
 * @property {string[]} gallery
 * @property {string} desc
 */

/**
 * @typedef {Object} Testimonial
 * @property {string} name
 * @property {string} role
 * @property {number} rating
 * @property {string} avatar
 * @property {string} quote
 */

/**
 * @typedef {Object} FilterState
 * @property {string} deal
 * @property {string} type
 * @property {string} region
 * @property {string} beds
 * @property {string} min
 * @property {string} max
 */

/**
 * @typedef {Object} AppState
 * @property {Set<number>} favorites
 * @property {FilterState} filters
 * @property {number} testiIndex
 */

export {};
