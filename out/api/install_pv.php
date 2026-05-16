<?php
// public/api/install_pv.php - REBUILD TABLES
header("Content-Type: application/json");
include_once 'config.php';

try {
    // 1. Garante que a tabela de planos existe
    $conn->exec("CREATE TABLE IF NOT EXISTS pv_planos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(255) NOT NULL,
        descricao TEXT,
        capitulos_por_dia INT DEFAULT 1,
        dias_estimados INT DEFAULT 30,
        imagem VARCHAR(255)
    )");

    // 2. Garante que a tabela de detalhes existe
    $conn->exec("CREATE TABLE IF NOT EXISTS pv_planos_detalhes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        plano_id INT,
        dia INT,
        livro VARCHAR(100),
        capitulo INT,
        INDEX(plano_id),
        INDEX(dia)
    )");

    // 3. RECRIA a tabela de planos ativos para garantir compatibilidade total
    $conn->exec("DROP TABLE IF EXISTS pv_usuario_planos_ativos");
    $conn->exec("CREATE TABLE pv_usuario_planos_ativos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT NOT NULL,
        plano_id INT NOT NULL,
        dia_atual INT DEFAULT 1,
        status VARCHAR(50) DEFAULT 'ativo',
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX(usuario_id),
        INDEX(plano_id)
    )");

    // 4. Garante que a tabela de leituras existe
    $conn->exec("CREATE TABLE IF NOT EXISTS pv_usuario_leituras (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT,
        livro VARCHAR(100),
        capitulo INT,
        data_leitura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        xp_ganho INT DEFAULT 10,
        ciclo INT DEFAULT 1,
        versiculos_lidos INT DEFAULT 0,
        UNIQUE KEY user_leitura (usuario_id, livro, capitulo)
    )");

    echo json_encode(["status" => "success", "message" => "Tabelas do Palavra Viva sincronizadas com sucesso!"]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
