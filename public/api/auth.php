<?php
// Chave secreta para assinatura dos tokens (guarde em segurança em produção)
define('API_SECRET_KEY', 'cese-secret-key-2026-super-safe-98765');

function generate_token($user_data) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    // O token no backend terá validade de 12 horas,
    // mas o frontend vai forçar logout após 30 minutos de INATIVIDADE.
    $payload = json_encode([
        'user' => $user_data,
        'iat' => time(),
        'exp' => time() + (12 * 3600) 
    ]);
    
    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, API_SECRET_KEY, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    
    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}

function verify_auth() {
    // Tenta pegar os headers
    $headers = null;
    if (function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
    } else {
        $headers = array();
        foreach($_SERVER as $key => $value) {
            if (substr($key, 0, 5) == 'HTTP_') {
                $headers[str_replace(' ', '-', ucwords(str_replace('_', ' ', strtolower(substr($key, 5)))))] = $value;
            }
        }
    }
    
    $authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : '';
    if (empty($authHeader) && isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
    }

    // Se for método OPTIONS, passa direto (CORS)
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        return null;
    }

    if (empty($authHeader) || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
        http_response_code(401);
        echo json_encode(["message" => "Acesso negado. Token não fornecido."]);
        exit;
    }

    $jwt = $matches[1];
    $tokenParts = explode('.', $jwt);
    if (count($tokenParts) != 3) {
        http_response_code(401);
        echo json_encode(["message" => "Token malformado."]);
        exit;
    }

    $payload = base64_decode(str_replace(['-', '_'], ['+', '/'], $tokenParts[1]));
    $signature_provided = $tokenParts[2];

    // check signature
    $base64UrlHeader = $tokenParts[0];
    $base64UrlPayload = $tokenParts[1];
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, API_SECRET_KEY, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

    if ($base64UrlSignature !== $signature_provided) {
        http_response_code(401);
        echo json_encode(["message" => "Assinatura do token inválida."]);
        exit;
    }

    $payload_data = json_decode($payload, true);
    if (isset($payload_data['exp']) && $payload_data['exp'] < time()) {
        http_response_code(401);
        echo json_encode(["message" => "Token expirado. Por favor, faça login novamente."]);
        exit;
    }

    return $payload_data['user'];
}
?>
