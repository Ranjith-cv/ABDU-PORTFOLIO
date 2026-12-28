<?php
define('VERCEL_PORTFOLIO', true);
ini_set('display_errors', '0');
session_save_path(sys_get_temp_dir());
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: private, no-store');
require dirname(__DIR__).'/index.php';
