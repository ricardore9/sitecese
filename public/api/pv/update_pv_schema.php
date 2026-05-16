<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../config.php';

$res = ["status" => "running", "steps" => []];

try {
    // 1. Atualiza tabela de USUARIOS com campos de gamificação
    $cols = [
        "xp_acumulado" => "INT DEFAULT 0",
        "ofensiva_dias" => "INT DEFAULT 0",
        "nivel_espiritual" => "VARCHAR(50) DEFAULT 'Semente'",
        "ultimo_acesso" => "DATE DEFAULT NULL",
        "total_dias_acesso" => "INT DEFAULT 0"
    ];

    foreach ($cols as $col => $def) {
        $check = $conn->query("SHOW COLUMNS FROM usuarios LIKE '$col'");
        if ($check->rowCount() == 0) {
            $conn->exec("ALTER TABLE usuarios ADD COLUMN $col $def");
            $res["steps"][] = "Coluna '$col' adicionada em usuarios.";
        }
    }

    // 2. Garante que as tabelas do PV existem
    $conn->exec("CREATE TABLE IF NOT EXISTS pv_usuario_leituras (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT NOT NULL,
        livro VARCHAR(100) NOT NULL,
        capitulo INT NOT NULL,
        xp_ganho INT DEFAULT 10,
        versiculos_lidos INT DEFAULT 0,
        data_leitura DATETIME DEFAULT CURRENT_TIMESTAMP,
        ciclo INT DEFAULT 1
    )");
    $res["steps"][] = "Tabela pv_usuario_leituras verificada.";

    $conn->exec("CREATE TABLE IF NOT EXISTS pv_usuario_planos_ativos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT NOT NULL,
        plano_id INT NOT NULL,
        dia_atual INT DEFAULT 1,
        data_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(20) DEFAULT 'ativo'
    )");
    $res["steps"][] = "Tabela pv_usuario_planos_ativos verificada.";

    $res["status"] = "success";
    $res["message"] = "Schema Palavra Viva atualizado!";

} catch(PDOException $e) {
    $res["status"] = "error";
    $res["message"] = $e->getMessage();
}

echo json_encode($res);
