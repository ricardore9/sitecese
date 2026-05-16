<?php
include_once 'config.php';

try {
    // 1. Tabela: Sermões (sermoes)
    // Deleta a tabela antiga se existir para recriar
    $conn->exec("DROP TABLE IF EXISTS sermons"); 
    $conn->exec("DROP TABLE IF EXISTS sermoes"); 
    
    $sql_sermoes = "CREATE TABLE sermoes (
        id INT(11) AUTO_INCREMENT PRIMARY KEY,
        titulo VARCHAR(255) NOT NULL,
        pregador VARCHAR(255) NOT NULL,
        link_video VARCHAR(255) NOT NULL, -- URL do YouTube ou ID
        data_culto DATETIME NOT NULL,
        data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    $conn->exec($sql_sermoes);

    // 2. Tabela: Artigos (artigos)
    $conn->exec("DROP TABLE IF EXISTS articles");
    $conn->exec("DROP TABLE IF EXISTS artigos");

    $sql_artigos = "CREATE TABLE artigos (
        id INT(11) AUTO_INCREMENT PRIMARY KEY,
        titulo VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NOT NULL UNIQUE,
        resumo TEXT,
        conteudo LONGTEXT,
        autor VARCHAR(100),
        imagem_capa VARCHAR(255),
        data_publicacao DATETIME DEFAULT CURRENT_TIMESTAMP,
        data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    $conn->exec($sql_artigos);

    // 3. Tabela: Eventos (eventos) - Novo!
    $conn->exec("DROP TABLE IF EXISTS eventos");

    $sql_eventos = "CREATE TABLE eventos (
        id INT(11) AUTO_INCREMENT PRIMARY KEY,
        titulo VARCHAR(255) NOT NULL,
        descricao TEXT,
        data_inicio DATETIME NOT NULL,
        data_fim DATETIME,
        local VARCHAR(255),
        imagem_banner VARCHAR(255),
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    $conn->exec($sql_eventos);

    // 4. Inserir Dados Iniciais (Sermões)
    $sql_insert = "INSERT INTO sermoes (titulo, pregador, link_video, data_culto) VALUES 
        ('Não Despreze os Pequenos Começos', 'Pr. Daniel Filho', 'qw6g5IQ2oAE', '2024-02-14'),
        ('A Grande Tribulação', 'Pr. Eduardo Cicote', 'ZOPZ52uza0U', '2024-02-11'),
        ('Culto de Batismo e Ceia', 'Igreja CESE', 'HosE5HeZFSA', '2024-02-04'),
        ('Culto Online', 'Igreja CESE', 'ZlTXvDkKS6E', '2021-02-01'),
        ('A Essência da Igreja', 'Pr. Eduardo Cicote', '85Qvo9T9Uec', '2024-01-28'),
        ('Natal na CESE 2023', 'Igreja CESE', 'RL-x-lxWGcw', '2023-12-25')";
    $conn->exec($sql_insert);

    // 5. Tabela: Usuários (usuarios)
    $conn->exec("DROP TABLE IF EXISTS users");
    $conn->exec("DROP TABLE IF EXISTS usuarios");

    $sql_usuarios = "CREATE TABLE usuarios (
        id INT(11) AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        senha VARCHAR(255) NOT NULL,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    $conn->exec($sql_usuarios);

    // 6. Inserir Usuário Admin Padrão
    // Senha padrão: #cese#2209 (Hash)
    $senha_hash = password_hash('#cese#2209', PASSWORD_DEFAULT);
    $sql_admin = "INSERT INTO usuarios (nome, email, senha) VALUES 
        ('Admin', 'admin@igrejacese.com.br', '$senha_hash')";
    $conn->exec($sql_admin);

    echo json_encode([
        "status" => "sucesso", 
        "mensagem" => "Tabelas (sermoes, artigos, eventos) criadas em Português com sucesso!"
    ]);

} catch(PDOException $e) {
    echo json_encode([
        "status" => "erro", 
        "mensagem" => "Erro ao criar tabelas: " . $e->getMessage()
    ]);
}
?>
