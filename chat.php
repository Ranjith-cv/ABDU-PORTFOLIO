<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function answer($text, $link = '', $mode = 'guide') {
    echo json_encode(compact('text','link','mode'), JSON_UNESCAPED_UNICODE);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); answer('Please send a message.'); }
$msg = $_POST['message'] ?? '';
if (!is_string($msg) || !trim($msg) || mb_strlen($msg)>2000) { http_response_code(400); answer('Please enter a short question.'); }
$profile = require __DIR__.'/config.php';
$contact = array_filter(array_intersect_key($profile,array_flip(['email','linkedin','github','whatsapp'])));
$info = $contact ? implode(' · ', $contact) : 'Use the consultation form below to tell Abdulla about your project.';
$topics = [
 ['whatsapp whats app wa number mobile phone', empty($profile['whatsapp']) ? 'Abdulla’s WhatsApp number isn’t listed yet. You can still ask me about document control here.' : 'Use the green WhatsApp button to start a chat with Abdulla.', 'contact'],
 ['contact hire email reach price cost rates quote available availability linkedin github connect call', $info, 'contact'],
 ['projects work portfolio samples examples case studies experience', 'The work section shows how Abdulla would handle a revised drawing, a material resubmission and a Zone B handover. These are illustrative examples.', 'work'],
 ['register registration numbering metadata filing edms index', 'Abdulla logs the document number, title, revision, originator, status and receipt date in a master register. Each entry links to the controlled file.', 'services'],
 ['drawing drawings revision revisions versions superseded', 'Abdulla checks the title block against the transmittal, verifies the issue status and keeps superseded copies separate from current drawings.', 'services'],
 ['transmittal transmittals distribution correspondence', 'A transmittal records what was issued, which revision, to whom, when and for what purpose. Abdulla tracks the issue and receipt together.', 'services'],
 ['submittals submittal approval approvals review tracking overdue', 'Abdulla logs each submittal, assigns the designated reviewer, tracks due dates and records the decision and any resubmission.', 'services'],
 ['handover closeout archive archiving manuals warranties', 'Abdulla checks as-built drawings, manuals and warranties against the handover index, resolves gaps and files the acceptance record.', 'services'],
 ['services skills offer provide expertise scope', 'Abdulla manages document registers, revisions, transmittals, review deadlines, access permissions and handover files. Which area do you need help with?', 'services'],
 ['who abdulla about background introduction controller bio role', 'Abdulla S is a document controller. He keeps project records organised and helps teams find the latest authorised revision.', 'about'],
 ['hello hi hey help', 'Hello! I’m Abdulla’s AI. Ask about document control, sample workflows or contacting Abdulla.', '']
];
require_once __DIR__.'/gemini.php';
$quick = ($_POST['quick'] ?? '') === '1' && in_array(strtolower(trim($msg)), ['whatsapp','contact','projects','services'], true);
$key = geminiKey();
if (!$quick && $key !== '' && function_exists('curl_init')) {
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
        http_response_code(403);
        answer('Please open the chat on the portfolio page.');
    }
    session_start();
    $now = time();
    $hits = array_filter($_SESSION['hits'] ?? [], fn($t) => $t > $now-60);
    if (count($hits) >= 8) {
        http_response_code(429);
        answer('Please wait a minute before asking another question.', '', 'ai');
    }
    $hits[] = $now;
    $_SESSION['hits'] = array_values($hits);
    $history = ($now - ($_SESSION['gemini_time'] ?? 0) < 1800) ? ($_SESSION['gemini_dialog'] ?? []) : [];
    session_write_close();
    $history[] = geminiTurn('user',trim($msg));
    [$text, $status] = geminiReply($key, $profile['ai_model'], $history, implode("\n",array_column(array_slice($topics,0,10),1)));
    if ($text !== '') {
        session_start();
        $history[] = geminiTurn('model',mb_substr($text,0,6000));
        $_SESSION['gemini_dialog'] = array_slice($history,-10);
        $_SESSION['gemini_time'] = time();
        session_write_close();
        answer($text, '', 'ai');
    }
    if ($status === 200) answer('I couldn’t answer that request. Please try rephrasing it.', '', 'ai');
    if (!preg_match('/\b(abdulla|portfolio|contact|document|services|projects|whatsapp)\b/i', $msg)) {
        answer($status === 429 ? 'Gemini has reached its usage limit. Please try again later.' : 'Gemini is unavailable right now. Please try again shortly. You can still use the portfolio buttons below.', '', 'ai');
    }
}
$words = array_unique(preg_split('/[^a-z0-9]+/',strtolower($msg),-1,PREG_SPLIT_NO_EMPTY));
$best = 0;
$reply = ['','General AI chat is currently offline. I can still help with Abdulla’s services, projects and contact details.',''];
foreach ($topics as $topic) {
    $score = count(array_intersect($words,explode(' ',$topic[0])));
    if ($score > $best && ($score>1 || count($words)<=2 || !in_array($topic[2],['about','work','contact'],true) || preg_match('/\b(abdulla|portfolio|projects?|contact|document|controller)\b/i',$msg))) { $best=$score; $reply=$topic; }
}
if (preg_match('/^(services|what do you do|what does abdulla do)[?.!]*$/i', trim($msg))) $reply=$topics[8];
answer($reply[1],$reply[2]);
