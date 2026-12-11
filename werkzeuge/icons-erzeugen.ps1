# Erzeugt die App-Icons (180, 192, 512 px) passend zu bilder/icon.svg. Nur Windows-Bordmittel.
# Aufruf: powershell -ExecutionPolicy Bypass -File werkzeuge\icons-erzeugen.ps1
Add-Type -AssemblyName System.Drawing
$ziel = Join-Path $PSScriptRoot "..\bilder"
foreach ($groesse in 180, 192, 512) {
  $bmp = New-Object System.Drawing.Bitmap $groesse, $groesse
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = "AntiAlias"
  $g.ScaleTransform($groesse / 512, $groesse / 512)
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml("#1c1813"))
  $gold = [System.Drawing.ColorTranslator]::FromHtml("#dcae62")
  $stift = New-Object System.Drawing.Pen $gold, 26
  $stift.LineJoin = "Round"
  $haus = New-Object System.Drawing.Drawing2D.GraphicsPath
  $haus.AddLines([System.Drawing.PointF[]]@(
    (New-Object System.Drawing.PointF 256, 118), (New-Object System.Drawing.PointF 392, 230),
    (New-Object System.Drawing.PointF 392, 400), (New-Object System.Drawing.PointF 120, 400),
    (New-Object System.Drawing.PointF 120, 230)))
  $haus.CloseFigure()
  $g.DrawPath($stift, $haus)
  $herz = New-Object System.Drawing.Drawing2D.GraphicsPath
  $herz.AddArc(200, 248, 56, 56, 150, 210)
  $herz.AddArc(256, 248, 56, 56, 180, 210)
  $herz.AddLine(306, 292, 256, 352)
  $herz.AddLine(256, 352, 206, 292)
  $herz.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush $gold), $herz)
  $bmp.Save((Join-Path $ziel "icon-$groesse.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
Write-Output "Icons erzeugt in $ziel"
