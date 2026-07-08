mod crypto;
mod encode;
mod generator;
mod hash;
mod http_tools;
mod java_tools;
mod launcher;
mod network;
mod payload_build;
mod pentest;
mod recon;
mod redteam;
mod security;
mod shiro;
mod sm;
mod text;
mod update;
mod utils;

use crypto::{
    aes_decrypt, aes_encrypt, generate_random_hex, rsa_decrypt, rsa_encrypt, rsa_generate_keypair,
    rsa_sign, rsa_verify,
};
use encode::{
    ascii_analyze, base32_decode, base32_encode, base64_decode, base64_encode, base64url_decode,
    base64url_encode, basic_auth_decode, basic_auth_encode, binary_decode, binary_encode,
    docker_auth_decode, hex_decode, hex_encode, html_decode, html_encode, powershell_encode, rot13,
    unicode_escape, unicode_unescape, url_decode, url_encode,
};
use generator::{dict_mutate, password_generate, random_string};
use hash::{
    hash_blake2b, hash_blake2s, hash_compare, hash_crc32, hash_identify, hash_md5, hash_nthash,
    hash_sha1, hash_sha256, hash_sha3_256, hash_sha3_512, hash_sha512, hashcat_line, hashcat_mode_hint,
    hmac_compute, hmac_sha256,
};
use http_tools::{
    cookie_build, cookie_parse, http_to_curl, jwt_crack_secrets, jwt_security_check, ldap_escape,
    security_headers_audit, subdomain_generate,
};
use java_tools::{
    java_charcode_build, java_gadget_hints, java_serial_detect, java_unicode_encode, log4j_payload_build,
};
use launcher::{tool_find_path, tool_launch};
use network::{
    cidr_calc, ip_convert, ip_parse, mac_format, parse_http_raw, parse_url, port_lookup, query_build,
    query_parse,
};
use payload_build::{
    fastjson_payload_build, jackson_payload_build, lfi_payload_build, sqli_payload_build,
    ssrf_payload_build, ssti_payload_build, xss_payload_build, xxe_payload_build,
};
use pentest::{bypass_encode, payload_list, wordlist_common};
use recon::{
    asset_classify, bypass_404_build, dir_fuzz_build, fingerprint_detect, host_collision_build,
    js_finder, secret_scan,
};
use redteam::{
    av_lookup, cs_cmd_build, download_cmd_build, msf_cmd_build, privesc_hint, redteam_cheatsheet,
    reverse_shell_build,
};
use security::cert_info_display;
use shiro::{shiro_common_keys, shiro_decrypt, shiro_encrypt, shiro_key_bruteforce};
use sm::{hash_sm3, sm4_decrypt, sm4_encrypt};
use text::{
    extract_iocs, json_format, json_minify, json_validate, regex_test, text_deduplicate_lines,
    text_diff, text_sort_lines, text_stats, text_transform, xml_validate,
};
use update::{app_version, check_update};
use utils::{
    current_timestamp, datetime_to_timestamp, jwt_decode, radix_convert, timestamp_to_datetime,
    uuid_generate,
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            base64_encode, base64_decode, base64url_encode, base64url_decode,
            base32_encode, base32_decode, url_encode, url_decode, hex_encode, hex_decode,
            binary_encode, binary_decode, rot13, html_encode, html_decode,
            unicode_escape, unicode_unescape, ascii_analyze, basic_auth_encode, basic_auth_decode,
            powershell_encode, docker_auth_decode,
            hash_md5, hash_sha1, hash_sha256, hash_sha512, hash_sha3_256, hash_sha3_512,
            hash_blake2b, hash_blake2s, hash_crc32, hash_nthash, hash_identify, hash_compare,
            hash_sm3, hashcat_mode_hint, hashcat_line,
            hmac_sha256, hmac_compute,
            aes_encrypt, aes_decrypt, sm4_encrypt, sm4_decrypt, generate_random_hex,
            rsa_generate_keypair, rsa_encrypt, rsa_decrypt, rsa_sign, rsa_verify,
            jwt_decode, jwt_security_check, jwt_crack_secrets, uuid_generate,
            timestamp_to_datetime, datetime_to_timestamp, current_timestamp, radix_convert,
            password_generate, random_string, dict_mutate,
            parse_url, query_parse, query_build, ip_parse, ip_convert, cidr_calc, mac_format,
            port_lookup, parse_http_raw, http_to_curl, security_headers_audit,
            cookie_parse, cookie_build, ldap_escape, subdomain_generate,
            json_format, json_minify, json_validate, regex_test, text_transform,
            text_sort_lines, text_deduplicate_lines, text_stats, extract_iocs, text_diff, xml_validate,
            cert_info_display,
            payload_list, bypass_encode, wordlist_common,
            sqli_payload_build, xss_payload_build, xxe_payload_build, ssrf_payload_build,
            fastjson_payload_build, lfi_payload_build, ssti_payload_build, jackson_payload_build,
            reverse_shell_build, download_cmd_build, msf_cmd_build, cs_cmd_build,
            redteam_cheatsheet, av_lookup, privesc_hint,
            js_finder, asset_classify, host_collision_build, bypass_404_build,
            fingerprint_detect, secret_scan, dir_fuzz_build,
            shiro_decrypt, shiro_encrypt, shiro_key_bruteforce, shiro_common_keys,
            java_unicode_encode, java_charcode_build, java_serial_detect, java_gadget_hints,
            log4j_payload_build,
            tool_find_path, tool_launch,
            app_version, check_update,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
