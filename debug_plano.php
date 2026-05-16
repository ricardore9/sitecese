<?php
$paths = ['api/config.php', 'public/api/config.php', '../api/config.php', '../config.php', 'config.php'];
foreach($paths as $path) {
    if(file_exists($path)) {
        include_once $path;
        break;
    }
}

if(!isset($conn)) {
    die(json_encode(["error" => "Config não encontrado"]));
}

header('Content-Type: application/json');

try {
    // Buscar o plano de Lucas
    $stP = $conn->prepare("SELECT id, nome FROM pv_planos WHERE nome LIKE '%Lucas%' LIMIT 1");
    $stP->execute();
    $plano = $stP->fetch(PDO::FETCH_ASSOC);

    if ($plano) {
        // Buscar os detalhes do Dia 1
        $stD = $conn->prepare("SELECT dia, livro, capitulo FROM pv_planos_detalhes WHERE plano_id = ? AND dia <= 5 ORDER BY dia ASC");
        $stD->execute([$plano['id']]);
        $detalhes = $stD->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            "plano" => $plano,
            "detalhes_primeiros_dias" => $detalhes
        ], JSON_PRETTY_PRINT);
    } else {
        echo json_encode(["error" => "Plano Lucas não encontrado"]);
    }
} catch (Exception $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
?>
