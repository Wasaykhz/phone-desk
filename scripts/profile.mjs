// Build-time customization. Invalid or missing settings block production uploads.
const phrase = /^[A-Za-z][A-Za-z0-9 -]{0,90}$/
const domain = /^(?:[a-z0-9-]+\.)+[a-z]{2,24}$/

export function applyProfile(source, profile) {
  const fields = ['student', 'study', 'campus', 'provider', 'application', 'photos']
  for (const name of fields) {
    const rule = ['campus', 'provider'].includes(name) ? domain : phrase
    const value = profile?.[name]
    if (typeof value !== 'string' || value.length > 100 || !rule.test(value)) {
      throw new Error('Missing or invalid deployment profile field: ' + name)
    }
  }
  function substitute(pattern, value, count) {
    if (source.split(pattern).length !== count + 1) {
      throw new Error('Profile marker mismatch. Check the Worker source before deployment.')
    }
    source = source.replaceAll(pattern, value)
  }
  substitute('an undergraduate AI student', profile.student, 1)
  substitute('studying AI.', profile.study + '.', 3)
  substitute('example\\.edu', profile.campus.replaceAll('.', '\\.'), 1)
  substitute('training.example.org', profile.provider, 1)
  substitute('Academy workshop application', profile.application, 1)
  substitute('Academy participant photos', profile.photos, 1)
  return source
}
