import { invoke } from "@tauri-apps/api/core";

function cmd<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  return invoke<T>(name, args);
}

export type ParsedUrl = {
  scheme: string;
  host: string;
  port: string;
  path: string;
  query: string;
  fragment: string;
  username: string;
  password: string;
};

export type JwtParts = {
  header: string;
  payload: string;
  signature: string;
};

export type RsaKeyPair = {
  public_key: string;
  private_key: string;
};

export type UpdateCheckResult = {
  current_version: string;
  latest_version: string | null;
  has_update: boolean;
  release_url: string | null;
  release_notes: string | null;
  published_at: string | null;
  error: string | null;
};

export const api = {
  base64Encode: (input: string) => cmd<string>("base64_encode", { input }),
  base64Decode: (input: string) => cmd<string>("base64_decode", { input }),
  base64urlEncode: (input: string) => cmd<string>("base64url_encode", { input }),
  base64urlDecode: (input: string) => cmd<string>("base64url_decode", { input }),
  base32Encode: (input: string) => cmd<string>("base32_encode", { input }),
  base32Decode: (input: string) => cmd<string>("base32_decode", { input }),
  urlEncode: (input: string) => cmd<string>("url_encode", { input }),
  urlDecode: (input: string) => cmd<string>("url_decode", { input }),
  hexEncode: (input: string) => cmd<string>("hex_encode", { input }),
  hexDecode: (input: string) => cmd<string>("hex_decode", { input }),
  binaryEncode: (input: string) => cmd<string>("binary_encode", { input }),
  binaryDecode: (input: string) => cmd<string>("binary_decode", { input }),
  htmlEncode: (input: string) => cmd<string>("html_encode", { input }),
  htmlDecode: (input: string) => cmd<string>("html_decode", { input }),
  unicodeEscape: (input: string) => cmd<string>("unicode_escape", { input }),
  unicodeUnescape: (input: string) => cmd<string>("unicode_unescape", { input }),
  rot13: (input: string) => cmd<string>("rot13", { input }),
  asciiAnalyze: (input: string) => cmd<string>("ascii_analyze", { input }),
  powershellEncode: (input: string) => cmd<string>("powershell_encode", { input }),
  dockerAuthDecode: (input: string) => cmd<string>("docker_auth_decode", { input }),
  ldapEscape: (input: string) => cmd<string>("ldap_escape", { input }),

  hashMd5: (input: string) => cmd<string>("hash_md5", { input }),
  hashSha1: (input: string) => cmd<string>("hash_sha1", { input }),
  hashSha256: (input: string) => cmd<string>("hash_sha256", { input }),
  hashSha512: (input: string) => cmd<string>("hash_sha512", { input }),
  hashSha3_256: (input: string) => cmd<string>("hash_sha3_256", { input }),
  hashSha3_512: (input: string) => cmd<string>("hash_sha3_512", { input }),
  hashBlake2b: (input: string) => cmd<string>("hash_blake2b", { input }),
  hashBlake2s: (input: string) => cmd<string>("hash_blake2s", { input }),
  hashCrc32: (input: string) => cmd<string>("hash_crc32", { input }),
  hashSm3: (input: string) => cmd<string>("hash_sm3", { input }),
  hashNthash: (input: string) => cmd<string>("hash_nthash", { input }),
  hashIdentify: (input: string) => cmd<string>("hash_identify", { input }),
  hashCompare: (left: string, right: string) => cmd<string>("hash_compare", { left, right }),
  hashcatModeHint: (input: string) => cmd<string>("hashcat_mode_hint", { input }),
  hashcatLine: (input: string, hashType: string) => cmd<string>("hashcat_line", { input, hashType }),
  hmacCompute: (algorithm: string, key: string, input: string) =>
    cmd<string>("hmac_compute", { algorithm, key, input }),

  generateRandomHex: (bytes: number) => cmd<string>("generate_random_hex", { bytes }),
  aesEncrypt: (mode: string, keyHex: string, ivHex: string, input: string) =>
    cmd<string>("aes_encrypt", { mode, keyHex, ivHex, input }),
  aesDecrypt: (mode: string, keyHex: string, ivHex: string, input: string) =>
    cmd<string>("aes_decrypt", { mode, keyHex, ivHex, input }),
  sm4Encrypt: (mode: string, keyHex: string, ivHex: string, input: string) =>
    cmd<string>("sm4_encrypt", { mode, keyHex, ivHex, input }),
  sm4Decrypt: (mode: string, keyHex: string, ivHex: string, input: string) =>
    cmd<string>("sm4_decrypt", { mode, keyHex, ivHex, input }),
  rsaGenerateKeypair: (bits: number) => cmd<RsaKeyPair>("rsa_generate_keypair", { bits }),
  rsaEncrypt: (publicKeyPem: string, input: string) => cmd<string>("rsa_encrypt", { publicKeyPem, input }),
  rsaDecrypt: (privateKeyPem: string, input: string) => cmd<string>("rsa_decrypt", { privateKeyPem, input }),
  rsaSign: (privateKeyPem: string, input: string) => cmd<string>("rsa_sign", { privateKeyPem, input }),
  rsaVerify: (publicKeyPem: string, input: string, signatureB64: string) =>
    cmd<boolean>("rsa_verify", { publicKeyPem, input, signatureB64 }),

  jwtDecode: (token: string) => cmd<JwtParts>("jwt_decode", { token }),
  jwtSecurityCheck: (token: string) => cmd<string>("jwt_security_check", { token }),
  jwtCrackSecrets: (token: string, wordlist: string) => cmd<string>("jwt_crack_secrets", { token, wordlist }),
  basicAuthEncode: (username: string, password: string) => cmd<string>("basic_auth_encode", { username, password }),
  basicAuthDecode: (input: string) => cmd<string>("basic_auth_decode", { input }),
  cookieParse: (input: string) => cmd<string>("cookie_parse", { input }),
  cookieBuild: (input: string) => cmd<string>("cookie_build", { input }),
  certInfoDisplay: (input: string) => cmd<string>("cert_info_display", { input }),
  shiroDecrypt: (cookie: string, key: string) => cmd<string>("shiro_decrypt", { cookie, key }),
  shiroEncrypt: (payload: string, key: string) => cmd<string>("shiro_encrypt", { payload, key }),
  shiroKeyBruteforce: (cookie: string, extraKeys: string) => cmd<string>("shiro_key_bruteforce", { cookie, extraKeys }),
  shiroCommonKeys: () => cmd<string>("shiro_common_keys"),

  passwordGenerate: (length: number, includeUpper: boolean, includeDigits: boolean, includeSymbols: boolean) =>
    cmd<string>("password_generate", { length, includeUpper, includeDigits, includeSymbols }),
  randomString: (length: number, mode: string) => cmd<string>("random_string", { length, mode }),
  uuidGenerate: () => cmd<string>("uuid_generate"),
  dictMutate: (base: string, rules: string) => cmd<string>("dict_mutate", { base, rules }),

  parseUrl: (input: string) => cmd<ParsedUrl>("parse_url", { input }),
  queryParse: (input: string) => cmd<string>("query_parse", { input }),
  queryBuild: (input: string) => cmd<string>("query_build", { input }),
  ipParse: (input: string) => cmd<string>("ip_parse", { input }),
  ipConvert: (input: string, mode: string) => cmd<string>("ip_convert", { input, mode }),
  cidrCalc: (input: string) => cmd<string>("cidr_calc", { input }),
  macFormat: (input: string) => cmd<string>("mac_format", { input }),
  portLookup: (input: string) => cmd<string>("port_lookup", { input }),
  securityHeadersAudit: (input: string) => cmd<string>("security_headers_audit", { input }),
  parseHttpRaw: (input: string) => cmd<string>("parse_http_raw", { input }),
  httpToCurl: (input: string) => cmd<string>("http_to_curl", { input }),
  subdomainGenerate: (domain: string, prefixes: string) => cmd<string>("subdomain_generate", { domain, prefixes }),
  currentTimestamp: () => cmd<string>("current_timestamp"),
  timestampToDatetime: (timestamp: string) => cmd<string>("timestamp_to_datetime", { timestamp }),
  datetimeToTimestamp: (input: string) => cmd<string>("datetime_to_timestamp", { input }),
  radixConvert: (input: string, fromBase: number, toBase: number) =>
    cmd<string>("radix_convert", { input, fromBase, toBase }),

  jsonFormat: (input: string) => cmd<string>("json_format", { input }),
  jsonMinify: (input: string) => cmd<string>("json_minify", { input }),
  jsonValidate: (input: string) => cmd<string>("json_validate", { input }),
  regexTest: (pattern: string, input: string, replacement: string) =>
    cmd<string>("regex_test", { pattern, input, replacement }),
  textTransform: (input: string, mode: string) => cmd<string>("text_transform", { input, mode }),
  textSortLines: (input: string, descending: boolean) => cmd<string>("text_sort_lines", { input, descending }),
  textDeduplicateLines: (input: string) => cmd<string>("text_deduplicate_lines", { input }),
  textStats: (input: string) => cmd<string>("text_stats", { input }),
  extractIocs: (input: string) => cmd<string>("extract_iocs", { input }),
  textDiff: (left: string, right: string) => cmd<string>("text_diff", { left, right }),
  xmlValidate: (input: string) => cmd<string>("xml_validate", { input }),

  payloadList: (category: string) => cmd<string>("payload_list", { category }),
  bypassEncode: (input: string) => cmd<string>("bypass_encode", { input }),
  wordlistCommon: (category: string) => cmd<string>("wordlist_common", { category }),
  sqliPayloadBuild: (args: Record<string, unknown>) => cmd<string>("sqli_payload_build", args),
  xssPayloadBuild: (args: Record<string, unknown>) => cmd<string>("xss_payload_build", args),
  xxePayloadBuild: (args: Record<string, unknown>) => cmd<string>("xxe_payload_build", args),
  ssrfPayloadBuild: (args: Record<string, unknown>) => cmd<string>("ssrf_payload_build", args),
  fastjsonPayloadBuild: (args: Record<string, unknown>) => cmd<string>("fastjson_payload_build", args),
  lfiPayloadBuild: (args: Record<string, unknown>) => cmd<string>("lfi_payload_build", args),
  sstiPayloadBuild: (args: Record<string, unknown>) => cmd<string>("ssti_payload_build", args),
  jacksonPayloadBuild: (args: Record<string, unknown>) => cmd<string>("jackson_payload_build", args),
  log4jPayloadBuild: (jndiUrl: string, variant: string) => cmd<string>("log4j_payload_build", { jndiUrl, variant }),

  jsFinder: (input: string) => cmd<string>("js_finder", { input }),
  assetClassify: (input: string) => cmd<string>("asset_classify", { input }),
  fingerprintDetect: (headers: string, body: string) => cmd<string>("fingerprint_detect", { headers, body }),
  secretScan: (input: string) => cmd<string>("secret_scan", { input }),
  hostCollisionBuild: (domain: string, ip: string) => cmd<string>("host_collision_build", { domain, ip }),
  bypass404Build: (path: string) => cmd<string>("bypass_404_build", { path }),
  dirFuzzBuild: (base: string, wordlist: string) => cmd<string>("dir_fuzz_build", { base, wordlist }),

  reverseShellBuild: (shell: string, os: string, host: string, port: number) =>
    cmd<string>("reverse_shell_build", { shell, os, host, port }),
  downloadCmdBuild: (os: string, url: string, method: string) => cmd<string>("download_cmd_build", { os, url, method }),
  msfCmdBuild: (payload: string, lhost: string, lport: number, format: string) =>
    cmd<string>("msf_cmd_build", { payload, lhost, lport, format }),
  csCmdBuild: (host: string, port: number, arch: string) => cmd<string>("cs_cmd_build", { host, port, arch }),
  redteamCheatsheet: (category: string) => cmd<string>("redteam_cheatsheet", { category }),
  avLookup: (input: string) => cmd<string>("av_lookup", { input }),
  privescHint: (os: string, detail: string) => cmd<string>("privesc_hint", { os, detail }),

  javaUnicodeEncode: (input: string) => cmd<string>("java_unicode_encode", { input }),
  javaCharcodeBuild: (input: string, style: string) => cmd<string>("java_charcode_build", { input, style }),
  javaSerialDetect: (input: string) => cmd<string>("java_serial_detect", { input }),
  javaGadgetHints: (library: string) => cmd<string>("java_gadget_hints", { library }),

  toolFindPath: (paths: string[]) => cmd<string | null>("tool_find_path", { paths }),
  toolLaunch: (paths: string[], command: string | null) => cmd<string>("tool_launch", { paths, command }),

  appVersion: () => cmd<string>("app_version"),
  checkUpdate: () => cmd<UpdateCheckResult>("check_update"),
};
