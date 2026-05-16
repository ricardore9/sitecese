<?php
// Tenta encontrar o config em diferentes locais possíveis
$paths = ['api/config.php', 'public/api/config.php', '../api/config.php'];
foreach($paths as $path) {
    if(file_exists($path)) {
        include_once $path;
        break;
    }
}

if(!isset($conn)) {
    die("Erro: Não foi possível encontrar o arquivo config.php");
}

$email = 'carinaholmo@gmail.com';
$st = $conn->prepare("UPDATE usuarios SET nivel = 'master' WHERE email = ?");
$st->execute([$email]);

if($st->rowCount() > 0) {
    echo "Sucesso! A conta $email agora é MASTER.";
} else {
    echo "Aviso: Nenhuma alteração feita (conta já pode ser Master ou email não encontrado).";
}
?>
