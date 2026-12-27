const normalize = value => typeof value === 'string' ? value.trim().toLowerCase() : ''

export function filterProperties(properties, country = '', state = '', city = '') {
  return properties.filter(property =>
    (!country || normalize(property.country) === normalize(country)) &&
    (!state || normalize(property.state) === normalize(state)) &&
    (!city || normalize(property.city) === normalize(city))
  )
}

function locations(properties, field) {
  const unique = new Map()
  properties.forEach(property => {
    const value = typeof property[field] === 'string' ? property[field].trim() : ''
    if (value && !unique.has(normalize(value))) unique.set(normalize(value), value)
  })
  return [...unique.values()].sort((a, b) => a.localeCompare(b))
}

export function locationOptions(properties, country = '', state = '') {
  const inCountry = filterProperties(properties, country)
  const inState = filterProperties(inCountry, '', state)
  return {
    countries: locations(properties, 'country'),
    states: country ? locations(inCountry, 'state') : [],
    cities: country && state ? locations(inState, 'city') : [],
  }
}
