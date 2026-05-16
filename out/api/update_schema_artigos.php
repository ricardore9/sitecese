<?php
header("Content-Type: application/json; charset=UTF-8");
include_once 'config.php';

try {
    // Adicionar coluna 'destaque' se não existir
    $check = $conn->query("SHOW COLUMNS FROM artigos LIKE 'destaque'");
    if ($check->rowCount() == 0) {
        $conn->exec("ALTER TABLE artigos ADD COLUMN destaque TINYINT(1) DEFAULT 0");
        echo "Coluna 'destaque' adicionada.<br>";
    } else {
        echo "Coluna 'destaque' ja existe.<br>";
    }

    // Adicionar coluna 'capa' se não existir
    $check2 = $conn->query("SHOW COLUMNS FROM artigos LIKE 'capa'");
    if ($check2->rowCount() == 0) {
        $conn->exec("ALTER TABLE artigos ADD COLUMN capa VARCHAR(255) DEFAULT NULL");
        echo "Coluna 'capa' adicionada.<br>";
    } else {
        echo "Coluna 'capa' ja existe.<br>";
    }
    
    // Adicionar coluna 'resumo' se não existir (Opcional, mas útil)
    $check3 = $conn->query("SHOW COLUMNS FROM artigos LIKE 'resumo'");
    if ($check3->rowCount() == 0) {
        $conn->exec("ALTER TABLE artigos ADD COLUMN resumo TEXT DEFAULT NULL");
        echo "Coluna 'resumo' adicionada.<br>";
    }

    echo json_encode(["message" => "Schema atualizado com sucesso."]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>
