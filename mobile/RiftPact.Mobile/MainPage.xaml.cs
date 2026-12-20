namespace RiftPact.Mobile;

public partial class MainPage : ContentPage
{
    public MainPage()
    {
        InitializeComponent();
    }

#if ANDROID
    protected override void OnHandlerChanged()
    {
        base.OnHandlerChanged();

        if (GameWebView.Handler?.PlatformView is Android.Webkit.WebView nativeWebView)
        {
            nativeWebView.Settings.JavaScriptEnabled = true;
            nativeWebView.Settings.DomStorageEnabled = true;
            nativeWebView.Settings.DatabaseEnabled = true;
            nativeWebView.Settings.AllowFileAccess = true;
            nativeWebView.Settings.AllowContentAccess = false;
            nativeWebView.Settings.AllowFileAccessFromFileURLs = true;
            nativeWebView.Settings.AllowUniversalAccessFromFileURLs = false;
        }
    }
#endif
}
