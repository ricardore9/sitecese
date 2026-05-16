<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include_once 'auth.php';
$logged_user = verify_auth();
if ($logged_user['nivel'] !== 'master') {
    http_response_code(403);
    echo json_encode(["message" => "Acesso restrito."]);
    exit;
}

include_once 'config.php';

try {
    // Total de versículos lidos por toda a igreja
    $stmtTotal = $conn->query("SELECT SUM(versiculos_lidos) FROM pv_usuario_leituras");
    $total_versiculos = intval($stmtTotal->fetchColumn()) ?: 0;

    // Total de capítulos lidos
    $stmtCaps = $conn->query("SELECT COUNT(*) FROM pv_usuario_leituras");
    $total_capitulos = intval($stmtCaps->fetchColumn()) ?: 0;

    // Total de usuários participando
    $stmtUsers = $conn->query("SELECT COUNT(DISTINCT usuario_id) FROM pv_usuario_leituras");
    $total_usuarios = intval($stmtUsers->fetchColumn()) ?: 0;

    // Planos ativos no momento
    $stmtPlanos = $conn->query("SELECT COUNT(*) FROM pv_usuario_planos_ativos WHERE status = 'ativo'");
    $planos_ativos = intval($stmtPlanos->fetchColumn()) ?: 0;

    echo json_encode([
        "total_versiculos" => $total_versiculos,
        "total_capitulos" => $total_capitulos,
        "total_usuarios" => $total_usuarios,
        "planos_ativos" => $planos_ativos
    ]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
