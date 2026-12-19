$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$source = [System.Drawing.Image]::FromFile((Join-Path $root 'public/assets/branding/ninth-aecx-logo.jpg'))
$destination = Join-Path $root 'public/icons'
[System.IO.Directory]::CreateDirectory($destination) | Out-Null
try {
  foreach ($icon in @(
    @{ Size=180; Name='ninth-180.png'; Scale=1.0 },
    @{ Size=192; Name='ninth-192.png'; Scale=1.0 },
    @{ Size=512; Name='ninth-512.png'; Scale=1.0 },
    @{ Size=512; Name='ninth-maskable-512.png'; Scale=0.86 }
  )) {
    $bitmap = [System.Drawing.Bitmap]::new($icon.Size, $icon.Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.Clear([System.Drawing.Color]::FromArgb(8,8,8))
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $side = [int][Math]::Round($icon.Size * $icon.Scale)
      $offset = [int][Math]::Floor(($icon.Size - $side) / 2)
      $graphics.DrawImage($source, $offset, $offset, $side, $side)
      $bitmap.Save((Join-Path $destination $icon.Name), [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $graphics.Dispose()
      $bitmap.Dispose()
    }
  }
} finally {
  $source.Dispose()
}
