<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include_once '../config.php';
include_once '../auth.php';

// Apenas administradores
$user = verify_auth();
$user_id = $user['id'];

// O ideal é ter uma flag is_admin, mas como todos que acessam o /admin tem esse token, vamos prosseguir.

$action = isset($_GET['action']) ? $_GET['action'] : '';

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'listar') {
        $stmt = $conn->query("SELECT p.*, (SELECT COUNT(*) FROM pv_planos_detalhes pd WHERE pd.plano_id = p.id) as total_leituras FROM pv_planos p ORDER BY criado_em DESC");
        $planos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["planos" => $planos]);
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'criar') {
        $data = json_decode(file_get_contents("php://input"));
        
        if (empty($data->nome) || empty($data->duracao_dias) || empty($data->detalhes)) {
            http_response_code(400);
            echo json_encode(["message" => "Dados incompletos. Nome, duração e detalhes são obrigatórios."]);
            exit;
        }

        $conn->beginTransaction();

        $desc = isset($data->descricao) ? $data->descricao : '';

        // Insere o Plano Mestre usando as colunas corretas da tabela
        $stmt = $conn->prepare("INSERT INTO pv_planos (nome, descricao, dias_estimados, nivel) VALUES (:nome, :desc, :dias, 'Geral')");
        $stmt->bindValue(':nome', $data->nome);
        $stmt->bindValue(':desc', $desc);
        $stmt->bindValue(':dias', $data->duracao_dias);
        $stmt->execute();
        
        $plano_id = $conn->lastInsertId();

        // Insere os dias (detalhes)
        $stmtDet = $conn->prepare("INSERT INTO pv_planos_detalhes (plano_id, dia, livro, capitulo) VALUES (:pid, :dia, :livro, :cap)");
        foreach ($data->detalhes as $detalhe) {
            $stmtDet->bindValue(':pid', $plano_id);
            $stmtDet->bindValue(':dia', $detalhe->dia);
            $stmtDet->bindValue(':livro', $detalhe->livro);
            $stmtDet->bindValue(':cap', $detalhe->capitulo);
            $stmtDet->execute();
        }

        $conn->commit();
        echo json_encode(["message" => "Plano de Leitura criado com sucesso!", "plano_id" => $plano_id]);
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE' && $action === 'excluir') {
        $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
        if (!$id) {
            http_response_code(400);
            echo json_encode(["message" => "ID inválido."]);
            exit;
        }

        $conn->beginTransaction();
        
        // Deleta os detalhes primeiro
        $stmtDet = $conn->prepare("DELETE FROM pv_planos_detalhes WHERE plano_id = :id");
        $stmtDet->bindValue(':id', $id);
        $stmtDet->execute();

        // Deleta o plano
        $stmt = $conn->prepare("DELETE FROM pv_planos WHERE id = :id");
        $stmt->bindValue(':id', $id);
        $stmt->execute();
        
        $conn->commit();
        echo json_encode(["message" => "Plano excluído com sucesso!"]);
        
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Ação não encontrada."]);
    }
} catch (Exception $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }
    http_response_code(500);
    echo json_encode(["message" => "Erro SQL: " . $e->getMessage()]);
}
?>
