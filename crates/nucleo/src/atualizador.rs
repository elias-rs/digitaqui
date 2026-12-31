//! O único ponto do programa que usa a internet, e só quando alguém aperta o botão.
//! Pergunta ao GitHub qual é a última versão. Nada é enviado além do pedido, e nada é instalado sozinho.

use std::time::Duration;

const PEDIDO: &str = "https://api.github.com/repos/elias-rs/digitaqui/releases/latest";
/// Endereço fixo: nunca abrimos um link que veio da resposta.
pub const PAGINA: &str = "https://github.com/elias-rs/digitaqui/releases/latest";

#[derive(serde::Serialize, Debug, PartialEq)]
pub struct Situacao {
    pub nova: bool,
    pub versao: String,
}

pub fn procura(atual: &str) -> Result<Situacao, String> {
    let agente: ureq::Agent = ureq::Agent::config_builder()
        .https_only(true)
        .timeout_global(Some(Duration::from_secs(12)))
        .tls_config(
            ureq::tls::TlsConfig::builder()
                .root_certs(ureq::tls::RootCerts::PlatformVerifier)
                .build(),
        )
        .build()
        .into();
    let mut r = match agente
        .get(PEDIDO)
        .header("User-Agent", "digitaqui")
        .header("Accept", "application/vnd.github+json")
        .call()
    {
        Ok(r) => r,
        Err(ureq::Error::StatusCode(404)) => return Err("Ainda não há versão publicada.".into()),
        Err(_) => return Err("Não foi possível consultar. Confira a internet.".into()),
    };
    let t = r
        .body_mut()
        .with_config()
        .limit(1024 * 1024)
        .read_to_string()
        .map_err(|_| "A resposta veio incompleta.")?;
    let v: serde_json::Value =
        serde_json::from_str(&t).map_err(|_| "A resposta não foi entendida.")?;
    compara(atual, v["tag_name"].as_str().unwrap_or(""))
}

fn numeros(v: &str) -> Option<[u32; 3]> {
    let mut p = v.trim_start_matches('v').split('.').map(|x| x.parse().ok());
    let n = [p.next()??, p.next()??, p.next()??];
    p.next().is_none().then_some(n)
}

fn compara(atual: &str, outra: &str) -> Result<Situacao, String> {
    let (a, o) = (
        numeros(atual).ok_or("Versão atual inválida.")?,
        numeros(outra).ok_or("A resposta não foi entendida.")?,
    );
    Ok(Situacao {
        nova: o > a,
        versao: format!("{}.{}.{}", o[0], o[1], o[2]),
    })
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn compara_versoes_como_numeros() {
        assert!(compara("0.9.0", "v0.10.0").unwrap().nova);
        assert!(!compara("1.0.0", "v1.0.0").unwrap().nova);
        assert!(!compara("1.2.0", "v1.1.9").unwrap().nova);
        for ruim in ["", "v1", "v1.2.3.4", "<script>", "v1.2.x"] {
            assert!(compara("1.0.0", ruim).is_err());
        }
    }
}
