#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) a partir da saída
REAL de `./bin/ara937 demo` — identidades, vereditos, carimbos e
impressões parseados na hora. Cena: mesa de madeira, livro de registro
encadernado em couro verde, fichas, carimbos e selo dourado.
SIMULAÇÃO rotulada: assinatura de brinquedo, não prova identidade."""
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
L, A = 820, 460
FD = "/usr/share/fonts/truetype/dejavu/"


def fonte(nome, tam):
    return ImageFont.truetype(FD + nome, tam)


SERIF_B = lambda t: fonte("DejaVuSerif-Bold.ttf", t)  # noqa: E731
SERIF = lambda t: fonte("DejaVuSerif.ttf", t)  # noqa: E731
MONO = lambda t: fonte("DejaVuSansMono.ttf", t)  # noqa: E731
MONO_B = lambda t: fonte("DejaVuSansMono-Bold.ttf", t)  # noqa: E731

CORES = {
    "VALIDO": (30, 107, 58),
    "EXPIRADO": (154, 106, 0),
    "REVOGADO": (163, 22, 33),
    "ADULTERADO": (91, 26, 110),
}


def ler_demo():
    saida = subprocess.run([str(RAIZ / "bin" / "ara937"), "demo"],
                           capture_output=True, text=True, check=True, cwd=RAIZ).stdout
    itens = []
    padrao = (r"\[(AGT-\d+)\] (.+?) — (.+?) \(.+?\)\n"
              r"\s+veredito: (\w+) · carimbo: (\w+) · validade: ([\d-]+) · estado: (\w+)\n"
              r"\s+impressao: ([0-9a-f]+)…")
    for m in re.finditer(padrao, saida):
        itens.append({"id": m.group(1), "nome": m.group(2), "papel": m.group(3),
                      "veredito": m.group(4), "carimbo": m.group(5),
                      "validade": m.group(6), "estado": m.group(7),
                      "impressao": m.group(8)})
    resumo = re.search(r"resumo: valido=(\d+) expirado=(\d+) revogado=(\d+) adulterado=(\d+)", saida)
    if len(itens) != 6 or not resumo:
        sys.exit(f"demo inesperada: {len(itens)} identidades parseadas")
    return itens, tuple(int(g) for g in resumo.groups())


def carimbo(texto, cor, tam=13):
    f = MONO_B(tam)
    tmp = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
    caixa = ImageDraw.Draw(tmp).textbbox((0, 0), texto, font=f)
    w, h = caixa[2] - caixa[0] + 18, caixa[3] - caixa[1] + 14
    img = Image.new("RGBA", (w + 8, h + 8), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([4, 4, w + 3, h + 3], radius=4, outline=cor + (225,), width=3)
    d.text(((w + 8) / 2, (h + 8) / 2), texto, font=f, fill=cor + (225,), anchor="mm")
    return img.rotate(6, expand=True, resample=Image.BICUBIC)


def cena(itens, resumo, carimbados=6, ferramenta=None):
    img = Image.new("RGB", (L, A), (74, 52, 33))
    d = ImageDraw.Draw(img, "RGBA")
    for x in range(0, L, 122):  # tábuas da mesa
        d.line([(x, 0), (x, A)], fill=(60, 42, 26), width=4)
    # capa de couro verde com filete dourado
    d.rounded_rectangle([26, 18, L - 26, A - 18], radius=10, fill=(23, 61, 44),
                        outline=(14, 42, 30), width=3)
    d.rounded_rectangle([38, 30, L - 38, A - 30], radius=7, outline=(201, 162, 39), width=2)
    d.text((L / 2, 52), "CARTÓRIO · ARA 937", font=SERIF(24), fill=(232, 217, 168), anchor="mm")
    d.text((L / 2, 78), "Identidade de Agentes — livro de registro (identidades fictícias)",
           font=SERIF(13.5), fill=(205, 184, 119), anchor="mm")
    # livro aberto: duas páginas pautadas
    d.rectangle([58, 96, 402, 402], fill=(247, 239, 218))
    d.rectangle([418, 96, 762, 402], fill=(247, 239, 218))
    for pagina_x in (58, 418):
        for y in range(126, 398, 28):
            d.line([(pagina_x + 8, y), (pagina_x + 336, y)], fill=(216, 201, 163), width=1)
    d.line([(96, 96), (96, 402)], fill=(192, 57, 43, 140), width=2)
    d.line([(452, 96), (452, 402)], fill=(192, 57, 43, 140), width=2)
    d.rectangle([402, 96, 418, 402], fill=(216, 201, 163))
    # página esquerda: linhas do livro + carimbos
    d.text((108, 106), "LIVRO DE REGISTRO", font=SERIF_B(14), fill=(23, 61, 44))
    for i, item in enumerate(itens):
        y = 132 + i * 44
        d.text((108, y), f"{item['id']} · {item['nome']}", font=SERIF_B(13), fill=(44, 33, 20))
        d.text((108, y + 19), f"{item['papel']} · val. {item['validade']}",
               font=MONO(10.5), fill=(107, 88, 54))
        if i < carimbados:
            selo = carimbo(item["carimbo"], CORES[item["veredito"]], tam=11)
            img.paste(selo, (398 - selo.width, y - 4), selo)
            d = ImageDraw.Draw(img, "RGBA")
    # página direita: ficha de identidade em destaque
    f0 = itens[0]
    d.text((464, 106), "FICHA DE IDENTIDADE", font=SERIF_B(14), fill=(23, 61, 44))
    d.rectangle([464, 130, 742, 286], fill=(255, 250, 240), outline=(203, 185, 141), width=2)
    d.text((480, 146), f0["nome"], font=SERIF_B(19), fill=(44, 33, 20))
    linhas = [f"identificador: {f0['id']}", f"papel: {f0['papel']}",
              f"validade: {f0['validade']} · estado: {f0['estado']}",
              f"impressão: {f0['impressao']}…", "assinatura: simulada (HMAC)"]
    for j, linha in enumerate(linhas):
        d.text((480, 182 + j * 21), linha, font=MONO(12), fill=(74, 58, 32))
    if carimbados >= 1:
        selo = carimbo(f0["carimbo"], CORES[f0["veredito"]], tam=15)
        img.paste(selo, (742 - selo.width - 8, 238), selo)
        d = ImageDraw.Draw(img, "RGBA")
    # selo dourado + resumo + aviso
    d.ellipse([668, 306, 748, 386], outline=(201, 162, 39), width=3)
    d.ellipse([678, 316, 738, 376], outline=(201, 162, 39), width=1)
    d.text((708, 338), "ARA", font=SERIF(13), fill=(138, 109, 28), anchor="mm")
    d.text((708, 358), "937", font=SERIF_B(15), fill=(138, 109, 28), anchor="mm")
    d.text((464, 312), f"válido {resumo[0]} · expirado {resumo[1]}", font=MONO(12.5), fill=(44, 33, 20))
    d.text((464, 334), f"revogado {resumo[2]} · adulterado {resumo[3]}", font=MONO(12.5), fill=(44, 33, 20))
    d.text((464, 362), "SIMULAÇÃO: assinatura de", font=MONO_B(11.5), fill=(163, 22, 33))
    d.text((464, 380), "brinquedo — não prova identidade", font=MONO_B(11.5), fill=(163, 22, 33))
    d.text((L / 2, A - 40), "127.0.0.1:9370 · só nesta máquina · impressão SHA-256 canônica",
           font=MONO(12), fill=(232, 217, 168), anchor="mm")
    if ferramenta is not None:  # carimbo de madeira descendo sobre a linha
        fx, fy = ferramenta
        d.ellipse([fx - 16, fy - 58, fx + 16, fy - 26], fill=(122, 82, 46), outline=(90, 60, 32), width=2)
        d.rectangle([fx - 7, fy - 30, fx + 7, fy - 8], fill=(100, 66, 38))
        d.rectangle([fx - 42, fy - 10, fx + 42, fy + 6], fill=(74, 52, 33))
    return img


def main():
    itens, resumo = ler_demo()
    cena(itens, resumo).save(RAIZ / "assets" / "print.png")
    quadros = []
    for i in range(12):
        carimbados = min(6, i // 2)
        linha = min(5, carimbados)
        y_alvo = 132 + linha * 44 + 12
        descida = (i % 2) * 26  # ferramenta desce e carimba a cada 2 quadros
        ferramenta = (330, y_alvo - 34 + descida) if i < 11 else None
        quadros.append(cena(itens, resumo, carimbados, ferramenta))
    quadros[0].save(RAIZ / "assets" / "demo.gif", save_all=True,
                    append_images=quadros[1:], duration=420, loop=0)
    print("assets gerados: print.png e demo.gif (12 quadros)")


if __name__ == "__main__":
    main()
