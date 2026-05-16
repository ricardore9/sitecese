<?php
header("Content-Type: text/plain");
include_once '../config.php';
include_once '../auth.php';

echo "--- TESTE DE API PV ---\n";

try {
    echo "1. Verificando Tabelas...\n";
    $tables = ['usuarios', 'pv_usuario_leituras', 'pv_usuario_planos_ativos', 'pv_planos', 'pv_planos_detalhes'];
    foreach ($tables as $t) {
        $st = $conn->query("SHOW TABLES LIKE '$t'");
        echo "   - $t: " . ($st->rowCount() > 0 ? "OK" : "MISSING!") . "\n";
    }

    echo "2. Verificando Colunas Gamificação...\n";
    $cols = ['xp_acumulado', 'ofensiva_dias', 'nivel_espiritual', 'ultimo_acesso', 'total_dias_acesso'];
    foreach ($cols as $c) {
        $st = $conn->query("SHOW COLUMNS FROM usuarios LIKE '$c'");
        echo "   - $c: " . ($st->rowCount() > 0 ? "OK" : "MISSING!") . "\n";
    }

    echo "3. Verificando Planos do Usuário Carina (ID=11?)...\n";
    // Tenta achar o ID da Carina pelo email
    $stU = $conn->prepare("SELECT id FROM usuarios WHERE email = 'carinaholmo@gmail.com'");
    $stU->execute();
    $uid = $stU->fetchColumn();
    
    if ($uid) {
        echo "   - ID Carina: $uid\n";
        $stP = $conn->prepare("SELECT * FROM pv_usuario_planos_ativos WHERE usuario_id = ?");
        $stP->execute([$uid]);
        while($p = $stP->fetch(PDO::FETCH_ASSOC)) {
            echo "   - Plano ID: " . $p['plano_id'] . " (Status: " . ($p['status'] ?? 'NULL') . ", Dia: " . $p['dia_atual'] . ")\n";
        }
    } else {
        echo "   - Carina não encontrada pelo email.\n";
    }

} catch (Exception $e) {
    echo "!!! ERRO: " . $e->getMessage() . "\n";
}
