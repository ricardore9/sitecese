<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once 'config.php';

try {
    // Add 'nivel' column if not exists
    $check = $conn->query("SHOW COLUMNS FROM usuarios LIKE 'nivel'");
    if ($check->rowCount() == 0) {
        $conn->exec("ALTER TABLE usuarios ADD COLUMN nivel VARCHAR(20) NOT NULL DEFAULT 'pastor'");
        echo "Coluna 'nivel' adicionada.\n";
    }

    // Add 'foto' column if not exists
    $check = $conn->query("SHOW COLUMNS FROM usuarios LIKE 'foto'");
    if ($check->rowCount() == 0) {
        $conn->exec("ALTER TABLE usuarios ADD COLUMN foto VARCHAR(255) DEFAULT NULL");
        echo "Coluna 'foto' adicionada.\n";
    }

    // Ensure Master User exists and has correct level
    $masterEmail = 'admin@igrejacese.com.br';
    $stmt = $conn->prepare("SELECT id FROM usuarios WHERE email = :email");
    $stmt->execute([':email' => $masterEmail]);
    
    if ($stmt->rowCount() > 0) {
        // Update existing master
        $conn->prepare("UPDATE usuarios SET nivel = 'master' WHERE email = :email")
             ->execute([':email' => $masterEmail]);
        echo "Usuário Master atualizado.\n";
    } else {
        // Create master user if not exists (Default pass: 123456)
        $pass = password_hash('123456', PASSWORD_DEFAULT);
        $stmt = $conn->prepare("INSERT INTO usuarios (nome, email, senha, nivel) VALUES ('Master CESE', :email, :senha, 'master')");
        $stmt->execute([':email' => $masterEmail, ':senha' => $pass]);
        echo "Usuário Master criado.\n";
    }

    echo json_encode(["message" => "Schema de usuários atualizado com sucesso."]);

} catch(PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
?>
