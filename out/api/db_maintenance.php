<?php
include_once 'config.php';

echo "<h2>Verificando Schema do Banco de Dados...</h2>";

function checkAndAddColumn($conn, $table, $column, $definition) {
    try {
        $check = $conn->query("SHOW COLUMNS FROM $table LIKE '$column'");
        if ($check->rowCount() == 0) {
            echo "Coluna <strong>$column</strong> faltando em <strong>$table</strong>. Adicionando...<br>";
            $conn->exec("ALTER TABLE $table ADD $column $definition");
            echo "Coluna $column adicionada com sucesso!<br>";
        } else {
            echo "Coluna $column já existe em $table.<br>";
        }
    } catch (PDOException $e) {
        echo "Erro ao verificar/adicionar $column: " . $e->getMessage() . "<br>";
    }
}

// 1. Verificar Tabela Artigos
echo "<h3>Tabela: artigos</h3>";

// CAPA e RESUMO (podem ser NULL)
checkAndAddColumn($conn, 'artigos', 'capa', 'VARCHAR(255) DEFAULT NULL');
checkAndAddColumn($conn, 'artigos', 'resumo', 'TEXT DEFAULT NULL');

// SLUG (Tratamento especial para UNIQUE)
try {
    $check = $conn->query("SHOW COLUMNS FROM artigos LIKE 'slug'");
    if ($check->rowCount() == 0) {
        echo "Coluna <strong>slug</strong> faltando. Adicionando...<br>";
        
        // 1. Adicionar como NULLable primeiro
        $conn->exec("ALTER TABLE artigos ADD slug VARCHAR(255) DEFAULT NULL");
        
        // 2. Preencher slugs vazios
        echo "Gerando slugs para artigos existentes...<br>";
        $stmt = $conn->query("SELECT id, titulo FROM artigos WHERE slug IS NULL OR slug = ''");
        $artigos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($artigos as $artigo) {
            $baseSlug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', iconv('UTF-8', 'ASCII//TRANSLIT', $artigo['titulo']))));
            $slug = $baseSlug;
            $count = 1;
            
            // Garantir unicidade
            while(true) {
                $checkSlug = $conn->prepare("SELECT id FROM artigos WHERE slug = ? AND id != ?");
                $checkSlug->execute([$slug, $artigo['id']]);
                if($checkSlug->rowCount() == 0) break;
                $slug = $baseSlug . '-' . $count;
                $count++;
            }
            
            $update = $conn->prepare("UPDATE artigos SET slug = ? WHERE id = ?");
            $update->execute([$slug, $artigo['id']]);
            echo "Slug gerado para ID {$artigo['id']}: $slug<br>";
        }
        
        // 3. Adicionar constraint UNIQUE e NOT NULL
        $conn->exec("ALTER TABLE artigos MODIFY slug VARCHAR(255) NOT NULL");
        $conn->exec("ALTER TABLE artigos ADD UNIQUE (slug)");
        echo "Coluna slug configurada como UNIQUE e NOT NULL.<br>";
        
    } else {
        echo "Coluna slug já existe.<br>";
    }
} catch (PDOException $e) {
    echo "Erro ao processar slug: " . $e->getMessage() . "<br>";
}

// 2. Verificar Tabela Usuarios
echo "<hr><h3>Tabela: usuarios</h3>";
checkAndAddColumn($conn, 'usuarios', 'nivel', "VARCHAR(50) DEFAULT 'master'");
checkAndAddColumn($conn, 'usuarios', 'foto', "VARCHAR(255) DEFAULT NULL");

echo "<hr><h3>Concluído!</h3>";
?>
