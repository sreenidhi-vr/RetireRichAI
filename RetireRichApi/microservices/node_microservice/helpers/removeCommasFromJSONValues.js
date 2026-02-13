/**
 * Recursively removes commas from all string values within a JSON object or array.
 *
 * @param {object|array|string} obj - The JSON object, array, or string to process.
 * @return {object|array|string} A new JSON object, array, or string with commas removed from all string values.
 */
function removeCommasFromJSONValues(obj) {
  // If the object is a string, remove commas from it
  if (typeof obj === 'string') {
    return obj.replace(/,/g, '');
  }

  // If the object is an array, recursively process each element
  else if (Array.isArray(obj)) {
    return obj.map(removeCommasFromJSONValues);
  }

  // If the object is an object, recursively process each value
  else if (typeof obj === 'object' && obj !== null) {
    const newObj = {};
    for (const key in obj) {
      newObj[key] = removeCommasFromJSONValues(obj[key]);
    }
    return newObj;
  }

  // Otherwise, return the object as is
  else {
    return obj;
  }
}

exports.removeCommasFromJSONValues = removeCommasFromJSONValues;
