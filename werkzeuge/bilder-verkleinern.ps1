# Verkleinert Rohbilder aus bilder\themen\roh\ auf 1170 px Breite (JPEG, Qualität 70) nach bilder\themen\.
# Aufruf: powershell -ExecutionPolicy Bypass -File werkzeuge\bilder-verkleinern.ps1
Add-Type -AssemblyName System.Drawing
$roh = Join-Path $PSScriptRoot "..\bilder\themen\roh"
$ziel = Join-Path $PSScriptRoot "..\bilder\themen"
$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$parameter = New-Object System.Drawing.Imaging.EncoderParameters 1
$parameter.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 70L

Get-ChildItem $roh -File | Where-Object { $_.Extension -match '^\.(png|jpe?g|webp)$' } | ForEach-Object {
  $bild = [System.Drawing.Image]::FromFile($_.FullName)
  $faktor = [Math]::Min(1, 1170 / $bild.Width)
  $b = [int]($bild.Width * $faktor); $h = [int]($bild.Height * $faktor)
  $neu = New-Object System.Drawing.Bitmap $b, $h
  $g = [System.Drawing.Graphics]::FromImage($neu)
  $g.InterpolationMode = "HighQualityBicubic"
  $g.DrawImage($bild, 0, 0, $b, $h)
  $datei = Join-Path $ziel ($_.BaseName + ".jpg")
  $neu.Save($datei, $jpeg, $parameter)
  $g.Dispose(); $neu.Dispose(); $bild.Dispose()
  $kb = [int]((Get-Item $datei).Length / 1KB)
  Write-Output ("{0}.jpg  {1} x {2}  {3} KB{4}" -f $_.BaseName, $b, $h, $kb, $(if ($kb -gt 350) { "  (über 350 KB)" } else { "" }))
}
