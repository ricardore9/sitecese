<?php
// public/api/pv/planos.php - VERSÃO SINCRONIZADA
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

@include_once '../config.php';
@include_once '../auth.php';

$res = ["planos" => [], "plano_ativo" => null, "dia_atual" => null, "leitura_atual" => null];

try {
    if (isset($conn) && function_exists('verify_auth')) {
        $user = @verify_auth();
        if ($user && isset($user['id'])) {
            $user_id = intval($user['id']);
            $action = $_GET['action'] ?? '';

            if ($action === 'listar') {
                $st = $conn->query("SELECT * FROM pv_planos ORDER BY id DESC");
                if ($st) {
                    $res['planos'] = $st->fetchAll(PDO::FETCH_ASSOC);
                    foreach ($res['planos'] as &$p) {
                        $stC = $conn->prepare("SELECT COUNT(*) FROM pv_planos_detalhes WHERE plano_id = ?");
                        $stC->execute([$p['id']]);
                        $p['total_leituras'] = intval($stC->fetchColumn());
                    }
                }
                // Busca plano ativo na tabela nova
                $stA = $conn->prepare("SELECT plano_id, dia_atual FROM pv_usuario_planos_ativos WHERE usuario_id = ? AND status = 'ativo' ORDER BY id DESC LIMIT 1");
                $stA->execute([$user_id]);
                if ($ativo = $stA->fetch(PDO::FETCH_ASSOC)) {
                    $res['plano_ativo'] = $ativo['plano_id'];
                    $res['dia_atual'] = $ativo['dia_atual'];
                    $stD = $conn->prepare("SELECT livro, capitulo FROM pv_planos_detalhes WHERE plano_id = ? AND dia = ? LIMIT 1");
                    $stD->execute([$res['plano_ativo'], $res['dia_atual']]);
                    $res['leitura_atual'] = $stD->fetch(PDO::FETCH_ASSOC);
                }
                echo json_encode($res);
                exit;
            }

            if ($action === 'entrar') {
                $data = json_decode(file_get_contents("php://input"));
                $pid = intval($data->plano_id ?? 0);
                if ($pid > 0) {
                    $conn->prepare("DELETE FROM pv_usuario_planos_ativos WHERE usuario_id = ?")->execute([$user_id]);
                    $conn->prepare("INSERT INTO pv_usuario_planos_ativos (usuario_id, plano_id, dia_atual, status) VALUES (?, ?, 1, 'ativo')")->execute([$user_id, $pid]);
                }
                echo json_encode(["message" => "OK"]);
                exit;
            }
        }
    }
} catch (Exception $e) {}

echo json_encode($res);
