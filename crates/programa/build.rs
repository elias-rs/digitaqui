fn main() {
    println!("cargo:rerun-if-changed=../../ui");
    println!("cargo:rerun-if-changed=../../icones");
    #[cfg(windows)]
    {
        let mut r = winresource::WindowsResource::new();
        r.set_icon("../../icones/digitaqui.ico")
            .set("ProductName", "Digitaqui")
            .set("FileDescription", "Digitaqui")
            .set("LegalCopyright", "Licença MIT");
        r.compile().expect("recursos do Windows");
    }
}
