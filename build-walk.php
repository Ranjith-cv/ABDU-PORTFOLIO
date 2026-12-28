<?php
// Run offline with php -d extension=gd build-walk.php <source folder>
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$src = $argv[1] ?? '';
$out = __DIR__.'/assets/pose';
if (!is_dir($src) || !function_exists('imagewebp')) exit(1);
if (!is_dir($out)) mkdir($out);
$ids = [];
for ($n=1; $n<=240; $n++) {
    $file = sprintf('%s/frame_%03d.jpg',$src,$n);
    $jpg = imagecreatefromjpeg($file);
    if (!$jpg || imagesx($jpg)!==1920 || imagesy($jpg)!==1080) throw new Exception($file);
    $frame = imagecrop($jpg,['x'=>528,'y'=>0,'width'=>864,'height'=>1080]);
    imagealphablending($frame,false);
    // Use excess green, with a soft transition to retain hair and fabric edges.
    for ($y=0;$y<1080;$y++) for ($x=0;$x<864;$x++) {
        $c = imagecolorat($frame,$x,$y);
        $g = ($c>>8)&255;
        $r = $c>>16;
        $b = $c&255;
        $spill = $g-max($r,$b);
        if ($spill<=4) continue;
        $alpha = min(127,max(0,($spill-8)*3),max(0,($g-40)*2));
        $g = min($g,max($r,$b)+3);
        imagesetpixel($frame,$x,$y,$alpha===127 ? 0x7f000000 : ($alpha<<24)|($r<<16)|($g<<8)|$b);
    }
    foreach ([864,576] as $w) {
        $img=$frame;
        if ($w===576) {
            $img=imagecreatetruecolor(576,720);
            imagealphablending($img,false);
            imagecopyresampled($img,$frame,0,0,0,0,576,720,864,1080);
        }
        imagesavealpha($img,true);
        $path="$out/$w-$n.webp";
        if (!imagewebp($img,$path,$w===864?91:88) || !filesize($path)) throw new Exception($path);
    }
    $ids[]=$n;
    if ($n%30===0) echo "$n complete\n";
}
file_put_contents($out.'/frames.json',json_encode($ids));
require __DIR__.'/build-preview.php';
