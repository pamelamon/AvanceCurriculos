$root = $PSScriptRoot
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add('http://localhost:8765/')
$l.Start()
Write-Host 'Servindo em http://localhost:8765/'
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript'; '.mp3'='audio/mpeg'; '.mp4'='video/mp4' }
while ($l.IsListening) {
  $c = $l.GetContext()
  $p = Join-Path $root ([Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/')))
  if (Test-Path $p -PathType Leaf) {
    $b = [IO.File]::ReadAllBytes($p)
    $c.Response.ContentType = $types[[IO.Path]::GetExtension($p)]
    $c.Response.OutputStream.Write($b, 0, $b.Length)
  } else { $c.Response.StatusCode = 404 }
  $c.Response.Close()
}
