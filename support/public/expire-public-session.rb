app_id = ARGV[0].to_s
abort('missing application id') if app_id.empty?

cache = Rails.cache
pool = cache.redis
keys = if pool.respond_to?(:with)
  pool.with { |conn| conn.keys("*metadata-*-#{app_id}") }
else
  pool.keys("*metadata-*-#{app_id}")
end
abort("No metadata key for #{app_id}") if keys.empty?

raw_key = keys.first
namespace = cache.options[:namespace].to_s
logical_key = if namespace.empty?
  raw_key
else
  raw_key.delete_prefix("#{namespace}:")
end

payload = cache.read(logical_key)
abort("Could not read metadata for #{app_id}") unless payload.is_a?(Hash)

expired_at = 61.minutes.ago
payload = payload.dup
if payload.key?(:used_at) || !payload.key?('used_at')
  payload[:used_at] = expired_at
end
payload['used_at'] = expired_at if payload.key?('used_at')

cache.write(logical_key, payload, expires_in: 2.hours)
