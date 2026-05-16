<?php
header("Content-Type: text/html; charset=UTF-8");
include_once 'config.php';

echo "<h2>Criando Usuário Master...</h2>";

$nome = "Ricardo";
$email = "rhsilva1981@gmail.com";
$senha_plana = "cese2209";
$nivel = "master";

try {
    // 1. Verifica se o e-mail já existe
    $check = $conn->prepare("SELECT id FROM usuarios WHERE email = :email");
    $check->bindParam(':email', $email);
    $check->execute();

    if ($check->rowCount() > 0) {
        // Se já existe, apenas atualiza a senha para garantir o acesso
        echo "Usuário com o e-mail <strong>$email</strong> já existe. Atualizando a senha...<br>";
        
        $senha_hash = password_hash($senha_plana, PASSWORD_DEFAULT);
        $update = $conn->prepare("UPDATE usuarios SET senha = :senha, nivel = :nivel WHERE email = :email");
        $update->bindParam(':senha', $senha_hash);
        $update->bindParam(':nivel', $nivel);
        $update->bindParam(':email', $email);
        
        if ($update->execute()) {
            echo "<h3 style='color: green;'>Senha e nível atualizados com sucesso!</h3>";
        } else {
            echo "<h3 style='color: red;'>Erro ao atualizar o usuário.</h3>";
        }
    } else {
        // Se não existe, cria o novo usuário
        echo "Criando novo usuário <strong>$email</strong>...<br>";
        
        $senha_hash = password_hash($senha_plana, PASSWORD_DEFAULT);
        $insert = $conn->prepare("INSERT INTO usuarios (nome, email, senha, nivel) VALUES (:nome, :email, :senha, :nivel)");
        $insert->bindParam(':nome', $nome);
        $insert->bindParam(':email', $email);
        $insert->bindParam(':senha', $senha_hash);
        $insert->bindParam(':nivel', $nivel);
        
        if ($insert->execute()) {
            echo "<h3 style='color: green;'>Usuário master criado com sucesso!</h3>";
        } else {
            echo "<h3 style='color: red;'>Erro ao criar o usuário master.</h3>";
        }
    }

    echo "<hr><p><strong>Próximo passo:</strong> Volte para a <a href='../admin/login'>tela de Login</a> e entre com as novas credenciais.</p>";
    echo "<p style='color: red;'><b>ATENÇÃO:</b> Por motivos de segurança, apague este arquivo (create_master.php) do servidor após confirmar que conseguiu logar!</p>";

} catch (PDOException $e) {
    echo "<h3 style='color: red;'>Erro de Banco de Dados:</h3>";
    echo $e->getMessage();
}
?>
