<?php
/**
 * API DE LEITURA - LÓGICA REFEITA (REGRAS ABSOLUTAS DO USUÁRIO)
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

// Função auxiliar para remover acentos com segurança
function limparString($str) {
    $com_acentos = array('Š'=>'S', 'š'=>'s', 'Ž'=>'Z', 'ž'=>'z', 'À'=>'A', 'Á'=>'A', 'Â'=>'A', 'Ã'=>'A', 'Ä'=>'A', 'Å'=>'A', 'Æ'=>'A', 'Ç'=>'C', 'È'=>'E', 'É'=>'E', 'Ê'=>'E', 'Ë'=>'E', 'Ì'=>'I', 'Í'=>'I', 'Î'=>'I', 'Ï'=>'I', 'Ñ'=>'N', 'Ò'=>'O', 'Ó'=>'O', 'Ô'=>'O', 'Õ'=>'O', 'Ö'=>'O', 'Ø'=>'O', 'Ù'=>'U', 'Ú'=>'U', 'Û'=>'U', 'Ü'=>'U', 'Ý'=>'Y', 'Þ'=>'B', 'ß'=>'Ss', 'à'=>'a', 'á'=>'a', 'â'=>'a', 'ã'=>'a', 'ä'=>'a', 'å'=>'a', 'æ'=>'a', 'ç'=>'c', 'è'=>'e', 'é'=>'e', 'ê'=>'e', 'ë'=>'e', 'ì'=>'i', 'í'=>'i', 'î'=>'i', 'ï'=>'i', 'ð'=>'o', 'ñ'=>'n', 'ò'=>'o', 'ó'=>'o', 'ô'=>'o', 'õ'=>'o', 'ö'=>'o', 'ø'=>'o', 'ù'=>'u', 'ú'=>'u', 'û'=>'u', 'ý'=>'y', 'þ'=>'b', 'ÿ'=>'y');
    $str = strtr($str, $com_acentos);
    return strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $str));
}

try {
    switch ($action) {
        case 'status':
            $userData = [
                "versao_debug" => "ANTIGRAVITY_FINAL",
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

            try {
                $st = $conn->prepare("SELECT nome, xp_acumulado, ofensiva_dias, nivel_espiritual, foto, total_dias_acesso, ultimo_acesso FROM usuarios WHERE id = ?");
                $st->execute([$user_id]);
                $u = $st->fetch(PDO::FETCH_ASSOC);
                
                if ($u) {
                    $hoje = date('Y-m-d');
                    $ultimo = $u['ultimo_acesso'] ? date('Y-m-d', strtotime($u['ultimo_acesso'])) : null;
                    
                    $ofensiva = intval($u['ofensiva_dias'] ?? 0);
                    $total_dias = intval($u['total_dias_acesso'] ?? 0);

                    // Só processa se for um dia diferente do último acesso registrado
                    if ($ultimo !== $hoje) {
                        $total_dias += 1;

                        if ($ultimo === date('Y-m-d', strtotime('-1 day'))) {
                            // Entrou ontem, soma constância
                            $ofensiva += 1;
                        } else {
                            // Pulou um dia ou primeiro acesso: começa em 1
                            $ofensiva = 1;
                        }

                        $conn->prepare("UPDATE usuarios SET ofensiva_dias = ?, total_dias_acesso = ?, ultimo_acesso = ? WHERE id = ?")
                             ->execute([$ofensiva, $total_dias, $hoje, $user_id]);
                    }

                    $userData['nome'] = $u['nome'] ?? "Guerreiro";
                    $userData['xp_acumulado'] = intval($u['xp_acumulado'] ?? 0);
                    $userData['ofensiva_dias'] = $ofensiva;
                    $userData['total_dias_acesso'] = $total_dias;
                    $userData['nivel_espiritual'] = $u['nivel_espiritual'] ?? "Semente";
                    $userData['foto'] = $u['foto'];
                }
            } catch (Exception $e) {}

            try {
                $stV = $conn->prepare("SELECT SUM(versiculos_lidos) FROM pv_usuario_leituras WHERE usuario_id = ?");
                $stV->execute([$user_id]);
                $userData['total_versiculos'] = intval($stV->fetchColumn()) ?: 0;
            } catch (Exception $e) {}

            try {
                $stL = $conn->prepare("SELECT l.liv_nome, l.liv_id, 
                                      (SELECT MAX(CAST(ver_capitulo AS UNSIGNED)) FROM versiculos WHERE ver_liv_id = l.liv_id) as total_caps,
                                      COUNT(DISTINCT ul.capitulo) as lidos
                                      FROM livros l 
                                      JOIN pv_usuario_leituras ul ON TRIM(LOWER(ul.livro)) = TRIM(LOWER(l.liv_nome))
                                      WHERE ul.usuario_id = ? 
                                      GROUP BY l.liv_id, l.liv_nome 
                                      HAVING lidos >= total_caps");
                $stL->execute([$user_id]);
                while($l = $stL->fetch(PDO::FETCH_ASSOC)) {
                    $userData['livros_concluidos'][] = trim($l['liv_nome']);
                }
            } catch (Exception $e) {}

            try {
                $stP = $conn->prepare("SELECT plano_id, dia_atual FROM pv_usuario_planos_ativos WHERE usuario_id = ? AND (status = 'ativo' OR status IS NULL) ORDER BY id DESC LIMIT 1");
                $stP->execute([$user_id]);
                $pa = $stP->fetch(PDO::FETCH_ASSOC);
                if ($pa) {
                    $stPlan = $conn->prepare("SELECT nome, dias_estimados FROM pv_planos WHERE id = ?");
                    $stPlan->execute([$pa['plano_id']]);
                    $p = $stPlan->fetch(PDO::FETCH_ASSOC);

                    if ($p) {
                        // Offset cego à coluna "dia", respeitando a ordem real dos passos no banco
                        $offset = max(0, intval($pa['dia_atual']) - 1);
                        $stD = $conn->prepare("SELECT livro, capitulo FROM pv_planos_detalhes WHERE plano_id = ? ORDER BY dia ASC, CAST(capitulo AS UNSIGNED) ASC LIMIT 1 OFFSET $offset");
                        $stD->execute([$pa['plano_id']]);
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

            // REGRA 1 E 2: O capítulo já foi lido NESTE CICLO?
            $stCheck = $conn->prepare("SELECT id FROM pv_usuario_leituras WHERE usuario_id = ? AND LOWER(livro) = LOWER(?) AND capitulo = ?");
            $stCheck->execute([$user_id, $livro_nome, $capitulo]);
            $ja_leu = ($stCheck->rowCount() > 0);

            $xp_ganho = 0;
            $avancou_plano = false;

            // REGRA 3: Se NÃO leu neste ciclo, ganha pontos e registra.
            if (!$ja_leu) {
                $stLiv = $conn->prepare("SELECT liv_id FROM livros WHERE LOWER(liv_nome) = LOWER(?) LIMIT 1");
                $stLiv->execute([$livro_nome]);
                $liv_id = $stLiv->fetchColumn() ?: 1;

                // Filtra pela versão da bíblia (ver_vrs_id = 9) para não somar versículos de outras traduções
                $stV = $conn->prepare("SELECT COUNT(*) FROM versiculos WHERE ver_liv_id = ? AND ver_capitulo = ? AND ver_vrs_id = 9");
                $stV->execute([$liv_id, $capitulo]);
                $vcount = intval($stV->fetchColumn()) ?: 25;
                
                $conn->prepare("INSERT INTO pv_usuario_leituras (usuario_id, livro, capitulo, versiculos_lidos) VALUES (?, ?, ?, ?)")
                     ->execute([$user_id, $livro_nome, $capitulo, $vcount]);
                
                $xp_ganho = 10;
                $conn->prepare("UPDATE usuarios SET xp_acumulado = xp_acumulado + ? WHERE id = ?")->execute([$xp_ganho, $user_id]);
                
                $stXP = $conn->prepare("SELECT xp_acumulado FROM usuarios WHERE id = ?");
                $stXP->execute([$user_id]);
                $total_xp = intval($stXP->fetchColumn());
                
                $novo_nivel = "Semente";
                if ($total_xp >= 500) $novo_nivel = "Árvore Frutífera";
                elseif ($total_xp >= 200) $novo_nivel = "Planta Jovem";
                elseif ($total_xp >= 50) $novo_nivel = "Boa Terra";
                $conn->prepare("UPDATE usuarios SET nivel_espiritual = ? WHERE id = ?")->execute([$novo_nivel, $user_id]);
            }

            // REGRA DE AVANÇO DE PLANO (Independente do XP)
            $stP = $conn->prepare("SELECT id, plano_id, dia_atual FROM pv_usuario_planos_ativos WHERE usuario_id = ? AND (status = 'ativo' OR status IS NULL) ORDER BY id DESC LIMIT 1");
            $stP->execute([$user_id]);
            $pa = $stP->fetch(PDO::FETCH_ASSOC);

            if ($pa) {
                $offset = max(0, intval($pa['dia_atual']) - 1);
                // CAST(capitulo AS UNSIGNED) garante que o capítulo 10 não venha antes do 2
                $stD = $conn->prepare("SELECT livro, capitulo FROM pv_planos_detalhes WHERE plano_id = ? ORDER BY dia ASC, CAST(capitulo AS UNSIGNED) ASC LIMIT 1 OFFSET $offset");
                $stD->execute([$pa['plano_id']]);
                $det = $stD->fetch(PDO::FETCH_ASSOC);
                
                if ($det) {
                    $lp = limparString($det['livro']);
                    $ll = limparString($livro_nome);
                    
                    // Bate com o que o plano espera no passo atual?
                    if (intval($det['capitulo']) == $capitulo && ($lp == $ll || strpos($ll, $lp) !== false || strpos($lp, $ll) !== false)) {
                        $prox_dia = intval($pa['dia_atual']) + 1;
                        $conn->prepare("UPDATE pv_usuario_planos_ativos SET dia_atual = ? WHERE id = ?")->execute([$prox_dia, $pa['id']]);
                        $avancou_plano = true;
                    }
                }
            }

            $stU = $conn->prepare("SELECT xp_acumulado, nivel_espiritual FROM usuarios WHERE id = ?");
            $stU->execute([$user_id]);
            $uf = $stU->fetch(PDO::FETCH_ASSOC);

            // Apenas acusa "Já lido" como erro (Atenção) se ele não ganhou XP e nem avançou o plano
            $ja_lido_ui = ($xp_ganho == 0 && !$avancou_plano);

            echo json_encode([
                "success" => true,
                "xp_ganho" => $xp_ganho,
                "ja_lido" => $ja_lido_ui,
                "avancou_plano" => $avancou_plano,
                "user_stats" => [
                    "xp_acumulado" => intval($uf['xp_acumulado']),
                    "nivel_espiritual" => $uf['nivel_espiritual']
                ]
            ]);
            break;

        case 'resetar':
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
    http_response_code(500);
    echo json_encode([
        "error" => "Erro Fatal",
        "message" => $e->getMessage(),
        "line" => $e->getLine()
    ]);
}

