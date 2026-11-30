using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace VertixDashboard
{
    internal static class Program
    {
        [STAThread]
        static void Main()
        {
            ApplicationConfiguration.Initialize();
            var form = new Form { Text = "Vertix Dashboard", Width = 1440, Height = 900,
                StartPosition = FormStartPosition.CenterScreen, BackColor = Color.FromArgb(15, 17, 23) };
            var web = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(15, 17, 23) };
            form.Controls.Add(web);

            form.Load += async (s, e) =>
            {
                try
                {
                    string data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Vertix", "WebView2");
                    var env = await CoreWebView2Environment.CreateAsync(null, data);
                    await web.EnsureCoreWebView2Async(env);
                    web.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;
                    web.CoreWebView2.Settings.IsStatusBarEnabled = false;
                    web.CoreWebView2.Settings.AreDevToolsEnabled = Environment.GetCommandLineArgs().Contains("--devtools");

                    string www = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "www");
                    if (!File.Exists(Path.Combine(www, "Vertix Dashboard.html")))
                        www = @"F:\Project\Task Manager\VertixApp\www";

                    web.CoreWebView2.SetVirtualHostNameToFolderMapping("vertix.local", www, CoreWebView2HostResourceAccessKind.Allow);
                    web.CoreWebView2.Navigate("https://vertix.local/Vertix%20Dashboard.html");
                }
                catch (Exception ex)
                {
                    MessageBox.Show("Startup Error: " + ex.Message, "Vertix Dashboard", MessageBoxButtons.OK, MessageBoxIcon.Error);
                }
            };
            Application.Run(form);
        }
    }
}
