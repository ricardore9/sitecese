<?php
$paths = ['api/config.php', 'public/api/config.php', '../api/config.php', '../config.php', 'config.php'];
foreach($paths as $path) {
    if(file_exists($path)) {
        include_once $path;
        break;
    }
}

$user_id = 12; // Beatriz ou Carina

$stL = $conn->prepare("SELECT l.liv_nome, l.liv_id, 
                      (SELECT MAX(ver_capitulo) FROM versiculos WHERE ver_liv_id = l.liv_id) as total_caps,
                      COUNT(DISTINCT ul.capitulo) as lidos
                      FROM livros l 
                      JOIN pv_usuario_leituras ul ON LOWER(ul.livro) = LOWER(l.liv_nome) 
                      WHERE ul.usuario_id = ? 
                      GROUP BY l.liv_id, l.liv_nome");
$stL->execute([$user_id]);
$resultados = $stL->fetchAll(PDO::FETCH_ASSOC);

echo "<pre>RESULTADO DA QUERY DE LIVROS CONCLUÍDOS:\n";
print_r($resultados);
echo "</pre>";

$stR = $conn->prepare("SELECT DISTINCT livro, capitulo FROM pv_usuario_leituras WHERE usuario_id = ?");
$stR->execute([$user_id]);
echo "<pre>LEITURAS REAIS NO BANCO PARA O USER 12:\n";
print_r($stR->fetchAll(PDO::FETCH_ASSOC));
echo "</pre>";
?>
