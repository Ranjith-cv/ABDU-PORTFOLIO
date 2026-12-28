<?php
require_once __DIR__.'/whatsapp.php';
const DOCUMENT_SCOPES = [
    'Master Register',
    'Distribution Lists',
    'Review Tracking',
    'Access Control',
    'Drawing Control',
    'Transmittals',
    'Revision Control',
    'Document Checks',
    'Submittal Logs',
    'Electronic Filing',
    'Archiving',
    'Final Handover',
    'Multiple areas / help me choose'
];

function requestStore(): PDO {
    $dir = getenv('PORTFOLIO_DATA_DIR') ?: dirname(__DIR__, 3).'/abdulla-private';
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
        throw new RuntimeException('Storage directory unavailable.');
    }
    $real = realpath($dir);
    $web = realpath($_SERVER['DOCUMENT_ROOT'] ?? '') ?: __DIR__;
    if (!$real || str_starts_with(strtolower($real.DIRECTORY_SEPARATOR),strtolower($web.DIRECTORY_SEPARATOR))) {
        throw new RuntimeException('Use a private folder outside the document root.');
    }
    $db = new PDO('sqlite:'.$real.'/consultations.sqlite', null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $db->exec('PRAGMA busy_timeout=3000');
    $db->exec('CREATE TABLE IF NOT EXISTS requests (
        reference TEXT PRIMARY KEY, received TEXT DEFAULT CURRENT_TIMESTAMP,
        name TEXT NOT NULL, email TEXT NOT NULL, scope TEXT NOT NULL,
        phone TEXT NOT NULL, project TEXT NOT NULL)');
    return $db;
}

function validateConsultation(array $values): array {
    $errors = [];
    if ($values['name']==='' || mb_strlen($values['name'])>100 || !preg_match('/\p{L}/u',$values['name']) || preg_match('/[\x00-\x1f\p{N}]/u',$values['name'])) $errors['name']='Enter your name without numbers, up to 100 characters.';
    if (!filter_var($values['email'], FILTER_VALIDATE_EMAIL) || strlen($values['email'])>254) $errors['email']='Enter a valid work email address.';
    if (!in_array($values['scope'],DOCUMENT_SCOPES,true)) $errors['scope']='Choose a document control service.';
    if (!preg_match('/^[0-9]{7,15}$/D',$values['phone'])) $errors['phone']='Enter a phone number with 7 to 15 digits.';
    if ($values['project']==='' || mb_strlen($values['project'])>500) $errors['project']='Describe the project and timeline in up to 500 characters.';
    return $errors;
}

if (PHP_SAPI==='cli' && realpath($_SERVER['SCRIPT_FILENAME'])===__FILE__) {
    foreach (requestStore()->query('SELECT * FROM requests ORDER BY received DESC') as $row) {
        echo json_encode(array_filter($row,'is_string',ARRAY_FILTER_USE_KEY),JSON_UNESCAPED_UNICODE).PHP_EOL;
    }
    exit;
}
if (realpath($_SERVER['SCRIPT_FILENAME'])===__FILE__) {http_response_code(404);exit;}
session_start();
$_SESSION['consult_token'] ??= bin2hex(random_bytes(24));
$receipt = $_SESSION['consult_receipt'] ?? '';
unset($_SESSION['consult_receipt']);
$fields = array_fill_keys(['name','email','scope','phone','project'],'');
$errors = [];
$message = '';
if (($_SERVER['REQUEST_METHOD'] ?? '')==='POST') {
    $receipt='';
    foreach ($fields as $key=>$_) {
        $fields[$key] = is_string($_POST[$key]??null) ? trim($_POST[$key]) : '';
    }
    $errors=validateConsultation($fields);
    if (!is_string($_POST['token']??null) || !hash_equals($_SESSION['consult_token'],$_POST['token'])) {
        $message='Your form expired. Please refresh the page and try again.';
        http_response_code(403);
    } elseif ($errors) {
        http_response_code(422);
    } elseif (time()-($_SESSION['consult_last']??0)<30) {
        $message='Please wait 30 seconds before sending another request.';
        http_response_code(429);
    } else {
        try {
            $reference='DC-'.strtoupper(bin2hex(random_bytes(5)));
            if (defined('VERCEL_PORTFOLIO') && !getenv('PORTFOLIO_DATA_DIR')) {
                if (!whatsappReady() || !notifyWhatsapp($profile['whatsapp'], $reference, $fields)) {
                    throw new RuntimeException('WhatsApp delivery unavailable');
                }
                $forwarded = true;
            } else {
                $stmt=requestStore()->prepare('INSERT INTO requests (reference,name,email,scope,phone,project) VALUES (:reference,:name,:email,:scope,:phone,:project)');
                $stmt->execute(['reference'=>$reference]+$fields);
            }
            $receipt=$reference;
            $_SESSION['consult_last']=time();
            $_SESSION['consult_token']=bin2hex(random_bytes(24));
        } catch (Throwable $error) {
            error_log('Consultation storage failure: '.$error->getMessage());
            http_response_code(503);
            $message='Your request could not be saved. Please try again later.';
        }
    }
    if ($receipt && empty($forwarded) && whatsappReady()) {
        session_write_close();
        try {
            notifyWhatsapp($profile['whatsapp'], $reference, $fields);
        } catch (Throwable $e) {
            error_log('WhatsApp notification failed for '.$reference);
        }
        if (!str_contains($_SERVER['HTTP_ACCEPT']??'', 'application/json')) session_start();
    }
    if (str_contains($_SERVER['HTTP_ACCEPT']??'', 'application/json')) {
        header('Content-Type: application/json');
        echo json_encode(['errors'=>$errors,'message'=>$message,'reference'=>$receipt,'token'=>$_SESSION['consult_token']]);
        exit;
    }
    if ($receipt) {
        $_SESSION['consult_receipt']=$receipt;
        header('Location: ./#contact',true,303);
        exit;
    }
}
$token=$_SESSION['consult_token'];
session_write_close();
