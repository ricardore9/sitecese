<?php
/**
 * API DE LEITURA - VERSÃO BLINDADA (DEBUG MODE)
 * Esta versão foi projetada para nunca retornar Erro 500.
 */
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

include_once '../config.php';
include_once '../auth.php';

$user = verify_auth();
if (!$user) {
    http_response_code(401);
    echo json_encode(["error" => "Não autorizado"]);
    exit;
}

$user_id = intval($user['id']);
$action = $_GET['action'] ?? '';

try {
    switch ($action) {
        case 'status':
            $userData = [
                "versao_debug" => "ANTIGRAVITY_V5",
                "nome" => "Usuário",
                "xp_acumulado" => 0,
                "ofensiva_dias" => 0,
                "total_dias_acesso" => 0,
                "nivel_espiritual" => "Semente",
                "total_versiculos" => 0,
                "foto" => null,
                "plano" => null,
                "livros_concluidos" => []
            ];

            // 1. Dados Básicos do Usuário
            try {
                $st = $conn->prepare("SELECT nome, xp_acumulado, ofensiva_dias, nivel_espiritual, foto, total_dias_acesso FROM usuarios WHERE id = ?");
                $st->execute([$user_id]);
                $u = $st->fetch(PDO::FETCH_ASSOC);
                if ($u) {
                    $userData['nome'] = $u['nome'] ?? "Guerreiro";
                    $userData['xp_acumulado'] = intval($u['xp_acumulado'] ?? 0);
                    $userData['ofensiva_dias'] = intval($u['ofensiva_dias'] ?? 0);
                    $userData['total_dias_acesso'] = intval($u['total_dias_acesso'] ?? 0);
                    $userData['nivel_espiritual'] = $u['nivel_espiritual'] ?? "Semente";
                    $userData['foto'] = $u['foto'];
                }
            } catch (Exception $e) {}

            // 2. Total de Versículos
            try {
                $stV = $conn->prepare("SELECT SUM(versiculos_lidos) FROM pv_usuario_leituras WHERE usuario_id = ?");
                $stV->execute([$user_id]);
                $userData['total_versiculos'] = intval($stV->fetchColumn()) ?: 0;
            } catch (Exception $e) {}

            // 3. Livros Concluídos
            try {
                $stL = $conn->prepare("SELECT l.liv_nome, l.liv_id, 
                                      (SELECT MAX(ver_capitulo) FROM versiculos WHERE ver_liv_id = l.liv_id) as total_caps,
                                      COUNT(DISTINCT ul.capitulo) as lidos
                                      FROM livros l 
                                      JOIN pv_usuario_leituras ul ON LOWER(ul.livro) = LOWER(l.liv_nome) 
                                      WHERE ul.usuario_id = ? 
                                      GROUP BY l.liv_id, l.liv_nome 
                                      HAVING lidos >= total_caps");
                $stL->execute([$user_id]);
                while($l = $stL->fetch(PDO::FETCH_ASSOC)) {
                    $userData['livros_concluidos'][] = $l['liv_nome'];
                }
            } catch (Exception $e) {}

            // 4. Plano Ativo
            try {
                $stP = $conn->prepare("SELECT plano_id, dia_atual FROM pv_usuario_planos_ativos WHERE usuario_id = ? AND (status = 'ativo' OR status IS NULL) ORDER BY id DESC LIMIT 1");
                $stP->execute([$user_id]);
                $pa = $stP->fetch(PDO::FETCH_ASSOC);
                if ($pa) {
                    $stPlan = $conn->prepare("SELECT nome, dias_estimados FROM pv_planos WHERE id = ?");
                    $stPlan->execute([$pa['plano_id']]);
                    $p = $stPlan->fetch(PDO::FETCH_ASSOC);

                    if ($p) {
                        $stD = $conn->prepare("SELECT livro, capitulo FROM pv_planos_detalhes WHERE plano_id = ? AND dia = ? LIMIT 1");
                        $stD->execute([$pa['plano_id'], $pa['dia_atual']]);
                        $leitura = $stD->fetch(PDO::FETCH_ASSOC);

                        $livro_at = $leitura['livro'] ?? "Gênesis";
                        $cap_at = intval($leitura['capitulo'] ?? 1);

                        $stCL = $conn->prepare("SELECT id FROM pv_usuario_leituras WHERE usuario_id = ? AND LOWER(livro) = LOWER(?) AND capitulo = ?");
                        $stCL->execute([$user_id, $livro_at, $cap_at]);
                        $ja_leu = ($stCL->rowCount() > 0);

                        $userData['plano'] = [
                            "id" => $pa['plano_id'],
                            "nome" => $p['nome'], 
                            "dia_atual" => intval($pa['dia_atual']), 
                            "total_dias" => intval($p['dias_estimados']), 
                            "livro" => $livro_at, 
                            "capitulo" => $cap_at, 
                            "ja_lido" => $ja_leu
                        ];
                    }
                }
            } catch (Exception $e) {}

            echo json_encode($userData);
            break;

        case 'marcar':
            $data = json_decode(file_get_contents("php://input"), true);
            $livro_nome = trim($data['livro'] ?? '');
            $capitulo = intval($data['capitulo'] ?? 0);

            if ($livro_nome === '' || $capitulo === 0) {
                echo json_encode(["error" => "Dados inválidos"]);
                exit;
            }

            // Busca ID do livro (Case-insensitive)
            $stLiv = $conn->prepare("SELECT liv_id FROM livros WHERE LOWER(liv_nome) = LOWER(?) LIMIT 1");
            $stLiv->execute([$livro_nome]);
            $liv_id = $stLiv->fetchColumn() ?: 1;

            // Busca plano ativo para ver se esta leitura faz parte do progresso atual
            $stP = $conn->prepare("SELECT id, plano_id, dia_atual FROM pv_usuario_planos_ativos WHERE usuario_id = ? AND (status = 'ativo' OR status IS NULL) ORDER BY id DESC LIMIT 1");
            $stP->execute([$user_id]);
            $pa = $stP->fetch(PDO::FETCH_ASSOC);

            $eh_do_plano = false;
            if ($pa) {
                $stD = $conn->prepare("SELECT livro, capitulo FROM pv_planos_detalhes WHERE plano_id = ? AND dia = ? LIMIT 1");
                $stD->execute([$pa['plano_id'], $pa['dia_atual']]);
                $det = $stD->fetch(PDO::FETCH_ASSOC);
                if ($det && strtolower(trim($det['livro'])) == strtolower(trim($livro_nome)) && intval($det['capitulo']) == $capitulo) {
                    $eh_do_plano = true;
                }
            }

            // Verifica se já leu (Case-insensitive)
            $stCheck = $conn->prepare("SELECT id FROM pv_usuario_leituras WHERE usuario_id = ? AND LOWER(livro) = LOWER(?) AND capitulo = ?");
            $stCheck->execute([$user_id, $livro_nome, $capitulo]);
            $ja_leu = ($stCheck->rowCount() > 0);

            $xp_ganho = 0;
            // REGRA: Ganha XP se for a primeira vez OU se for a leitura atual do plano (mesmo que repetida de ciclos passados)
            if (!$ja_leu || $eh_do_plano) {
                // Se já leu mas é do plano, não inserimos duplicata na tabela de histórico, mas damos o XP e avançamos
                if (!$ja_leu) {
                    $stV = $conn->prepare("SELECT COUNT(*) FROM versiculos WHERE ver_liv_id = ? AND ver_capitulo = ? AND ver_vrs_id = 9");
                    $stV->execute([$liv_id, $capitulo]);
                    $vcount = intval($stV->fetchColumn()) ?: 25;

                    $conn->prepare("INSERT INTO pv_usuario_leituras (usuario_id, livro, capitulo, versiculos_lidos, data_leitura) VALUES (?, ?, ?, ?, NOW())")
                         ->execute([$user_id, $livro_nome, $capitulo, $vcount]);
                }
                
                $xp_ganho = 10;
                $conn->prepare("UPDATE usuarios SET xp_acumulado = xp_acumulado + ? WHERE id = ?")->execute([$xp_ganho, $user_id]);
                
                // Atualiza Nível
                $stXP = $conn->prepare("SELECT xp_acumulado FROM usuarios WHERE id = ?");
                $stXP->execute([$user_id]);
                $total_xp = intval($stXP->fetchColumn());
                
                $novo_nivel = "Semente";
                if ($total_xp >= 500) $novo_nivel = "Árvore Frutífera";
                elseif ($total_xp >= 200) $novo_nivel = "Planta Jovem";
                elseif ($total_xp >= 50) $novo_nivel = "Boa Terra";
                $conn->prepare("UPDATE usuarios SET nivel_espiritual = ? WHERE id = ?")->execute([$novo_nivel, $user_id]);
            }

            // Avança o plano se for a leitura correta
            if ($eh_do_plano) {
                $prox_dia = intval($pa['dia_atual']) + 1;
                $conn->prepare("UPDATE pv_usuario_planos_ativos SET dia_atual = ? WHERE id = ?")->execute([$prox_dia, $pa['id']]);
            }

            // Retorno com dados atualizados
            $stU = $conn->prepare("SELECT xp_acumulado, nivel_espiritual FROM usuarios WHERE id = ?");
            $stU->execute([$user_id]);
            $uf = $stU->fetch(PDO::FETCH_ASSOC);

            echo json_encode([
                "success" => true,
                "xp_ganho" => $xp_ganho,
                "ja_lido" => ($ja_leu && !$eh_do_plano), // Só diz que já leu se não for algo do plano
                "user_stats" => [
                    "xp_acumulado" => intval($uf['xp_acumulado']),
                    "nivel_espiritual" => $uf['nivel_espiritual']
                ]
            ]);
            break;

        case 'resetar':
            // Reset PROFUNDO
            $conn->prepare("DELETE FROM pv_usuario_leituras WHERE usuario_id = ?")->execute([$user_id]);
            $conn->prepare("UPDATE pv_usuario_planos_ativos SET dia_atual = 1 WHERE usuario_id = ?")->execute([$user_id]);
            $conn->prepare("UPDATE usuarios SET xp_acumulado = 0, nivel_espiritual = 'Semente', ofensiva_dias = 0, total_dias_acesso = 0 WHERE id = ?")->execute([$user_id]);
            echo json_encode(["success" => true]);
            break;

        default:
            echo json_encode(["error" => "Ação inválida"]);
            break;
    }
} catch (Throwable $e) {
    echo json_encode([
        "error" => "Erro Fatal",
        "message" => $e->getMessage(),
        "line" => $e->getLine()
    ]);
}
