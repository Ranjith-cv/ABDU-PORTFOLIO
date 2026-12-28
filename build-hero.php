<?php
// Offline build only: php -d extension=gd build-hero.php <source directory>
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$source = $argv[1] ?? '';
$out = __DIR__.'/assets/walk';
if (!is_dir($source) || !function_exists('imagewebp')) exit(1);
if (!is_dir($out)) mkdir($out);
$frames = $ids = [];
foreach (glob($source.'/ezgif-frame-*.jpg') as $path) {
    $hash = hash_file('sha256',$path);
    if (!isset($ids[$hash])) {
        $id = $ids[$hash] = count($ids);
        $jpeg = imagecreatefromjpeg($path);
        if (imagesx($jpeg)!==1920 || imagesy($jpeg)!==1080) throw new Exception($path);
        $frame = imagecrop($jpeg, ['x'=>608,'y'=>0,'width'=>736,'height'=>1080]);
        imagealphablending($frame,false);
        imagesavealpha($frame,true);
        // Feather the bright neutral matte, retaining the pale blue shirt.
        for ($y=0;$y<1080;$y++) for ($x=0;$x<736;$x++) {
            $rgb=imagecolorat($frame,$x,$y);
            $min=min($rgb>>16,($rgb>>8)&255,$rgb&255);
            if ($min<=223) continue;
            $alpha=min(127, (int)(($min-223)*5.3));
            imagesetpixel($frame,$x,$y,($alpha<<24)|$rgb);
        }
        foreach ([736,460] as $width) {
            $img=$frame;
            if ($width===460) {
                $img=imagecreatetruecolor(460,675);
                imagealphablending($img,false);
                imagecopyresampled($img,$frame,0,0,0,0,460,675,736,1080);
            }
            imagesavealpha($img,true);
            $file="$out/$width-$id.webp";
            if (!imagewebp($img,$file,90) || !filesize($file)) throw new Exception($file);
        }
    }
    $frames[]=$ids[$hash];
}
if(count($frames)!==70) throw new Exception('Expected 70 frames');
file_put_contents($out.'/frames.json',json_encode($frames));
echo count($ids).' unique frames'.PHP_EOL;
