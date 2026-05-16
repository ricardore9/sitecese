<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once 'config.php';

try {
    // Add 'ultimo_acesso' column
    $check = $conn->query("SHOW COLUMNS FROM usuarios LIKE 'ultimo_acesso'");
    if ($check->rowCount() == 0) {
        $conn->exec("ALTER TABLE usuarios ADD COLUMN ultimo_acesso DATE DEFAULT NULL");
        echo "Coluna 'ultimo_acesso' adicionada.\n";
    }

    // Add 'total_dias_acesso' column
    $check = $conn->query("SHOW COLUMNS FROM usuarios LIKE 'total_dias_acesso'");
    if ($check->rowCount() == 0) {
        $conn->exec("ALTER TABLE usuarios ADD COLUMN total_dias_acesso INT DEFAULT 0");
        echo "Coluna 'total_dias_acesso' adicionada.\n";
    }
    
    // Add 'xp_acumulado' if missing (though it should be there)
    $check = $conn->query("SHOW COLUMNS FROM usuarios LIKE 'xp_acumulado'");
    if ($check->rowCount() == 0) {
        $conn->exec("ALTER TABLE usuarios ADD COLUMN xp_acumulado INT DEFAULT 0");
        echo "Coluna 'xp_acumulado' adicionada.\n";
    }

    // Add 'ofensiva_dias' if missing
    $check = $conn->query("SHOW COLUMNS FROM usuarios LIKE 'ofensiva_dias'");
    if ($check->rowCount() == 0) {
        $conn->exec("ALTER TABLE usuarios ADD COLUMN ofensiva_dias INT DEFAULT 0");
        echo "Coluna 'ofensiva_dias' adicionada.\n";
    }

    echo json_encode(["message" => "Schema de ofensiva atualizado com sucesso."]);

} catch(PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
?>
