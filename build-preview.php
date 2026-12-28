<?php
// Evenly spaced transparent poses for continuous playback during network seeks.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$dir = __DIR__.'/assets/pose';
$frames = json_decode(file_get_contents("$dir/frames.json"), true);
foreach ([240,352] as $w) {
    $h = (int)($w*1.25);
    $sheet = imagecreatetruecolor(9*$w,9*$h);
    imagealphablending($sheet,false);
    imagesavealpha($sheet,true);
    for ($i=0;$i<=80;$i++) {
        $id = $frames[round($i*(count($frames)-1)/80)];
        $src = imagecreatefromwebp("$dir/576-$id.webp");
        imagecopyresampled($sheet,$src,($i%9)*$w,intdiv($i,9)*$h,0,0,$w,$h,576,720);
    }
    if (!imagewebp($sheet,"$dir/preview-$w.webp",84)) throw new RuntimeException('Preview build failed');
    unset($sheet);
}
