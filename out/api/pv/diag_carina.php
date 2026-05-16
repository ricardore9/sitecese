<?php
header("Content-Type: text/plain");
include_once '../config.php';

echo "--- DIAGNÓSTICO PROFUNDO: USUÁRIA CARINA ---\n";

try {
    $email = 'carinaholmo@gmail.com';
    $st = $conn->prepare("SELECT id, nome, xp_acumulado, nivel_espiritual FROM usuarios WHERE email = ?");
    $st->execute([$email]);
    $u = $st->fetch(PDO::FETCH_ASSOC);

    if (!$u) {
        die("Usuário não encontrado!");
    }

    echo "ID: " . $u['id'] . "\n";
    echo "Nome: " . $u['nome'] . "\n";
    echo "XP atual no DB: " . $u['xp_acumulado'] . "\n";
    echo "Nível: " . $u['nivel_espiritual'] . "\n";

    echo "\n--- ÚLTIMAS 10 LEITURAS REGISTRADAS ---\n";
    $stL = $conn->prepare("SELECT * FROM pv_usuario_leituras WHERE usuario_id = ? ORDER BY id DESC LIMIT 10");
    $stL->execute([$u['id']]);
    while($l = $stL->fetch(PDO::FETCH_ASSOC)) {
        echo "[ID: ".$l['id']."] Livro: '".$l['livro']."' | Cap: ".$l['capitulo']." | Data: ".$l['data_leitura']."\n";
    }

    echo "\n--- PLANOS ATIVOS ---\n";
    $stP = $conn->prepare("SELECT * FROM pv_usuario_planos_ativos WHERE usuario_id = ?");
    $stP->execute([$u['id']]);
    while($p = $stP->fetch(PDO::FETCH_ASSOC)) {
        echo "Plano ID: ".$p['plano_id']." | Dia Atual: ".$p['dia_atual']." | Status: ".$p['status']."\n";
    }

} catch (Exception $e) {
    echo "ERRO: " . $e->getMessage();
}
