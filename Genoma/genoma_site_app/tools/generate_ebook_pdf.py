from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets" / "ebook-genoma.pdf"


def cover(canvas, doc):
    width, height = A4
    canvas.saveState()
    canvas.setFillColor(colors.HexColor("#07100d"))
    canvas.rect(0, 0, width, height, fill=1, stroke=0)
    canvas.setFillColor(colors.HexColor("#24e486"))
    canvas.setFont("Helvetica-Bold", 54)
    canvas.drawCentredString(width / 2, height - 8 * cm, "GENOMA")
    canvas.setFillColor(colors.white)
    canvas.setFont("Helvetica", 19)
    canvas.drawCentredString(width / 2, height - 9.2 * cm, "A inteligencia por tras das decisoes")
    canvas.setFillColor(colors.HexColor("#b8c8c0"))
    canvas.setFont("Helvetica", 11)
    canvas.drawCentredString(
        width / 2,
        3.2 * cm,
        "Material educativo. Nao existe garantia de ganhos em jogos de azar.",
    )
    canvas.restoreState()


def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#d8dedb"))
    canvas.line(2 * cm, 1.55 * cm, A4[0] - 2 * cm, 1.55 * cm)
    canvas.setFillColor(colors.HexColor("#66756f"))
    canvas.setFont("Helvetica", 8)
    canvas.drawString(2 * cm, 1.15 * cm, "GENOMA - Ebook educacional")
    canvas.drawRightString(A4[0] - 2 * cm, 1.15 * cm, str(doc.page))
    canvas.restoreState()


def build_pdf():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="ChapterTitle",
            parent=styles["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=22,
            leading=27,
            textColor=colors.HexColor("#0d1b16"),
            spaceAfter=18,
        )
    )
    styles.add(
        ParagraphStyle(
            name="BodyTextLarge",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=11.5,
            leading=17,
            textColor=colors.HexColor("#1c2b25"),
            spaceAfter=11,
            alignment=TA_LEFT,
        )
    )
    styles.add(
        ParagraphStyle(
            name="CenterNote",
            parent=styles["BodyText"],
            fontName="Helvetica-Bold",
            fontSize=13,
            leading=18,
            textColor=colors.HexColor("#0d1b16"),
            alignment=TA_CENTER,
            spaceAfter=14,
        )
    )
    styles.add(
        ParagraphStyle(
            name="Prompt",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=10.5,
            leading=15,
            textColor=colors.HexColor("#24352e"),
            leftIndent=10,
            rightIndent=10,
        )
    )

    story = []
    story.append(Spacer(1, 24 * cm))
    story.append(PageBreak())

    intro = [
        "GENOMA nao e sobre sorte. E sobre decisao.",
        "Durante anos, milhoes de pessoas acreditaram que ganhar na Mega-Sena depende exclusivamente do acaso. Escolhem numeros por datas, repeticoes, sensacoes ou simples habito.",
        "O problema nao esta em jogar. O problema esta em jogar sem criterio.",
        "Este ebook nao promete milagres. Ele apresenta uma forma diferente de pensar: racional, analitica e consciente, utilizando a tecnologia como apoio a tomada de decisao.",
        "Aqui, voce aprendera como usar a inteligencia artificial para organizar escolhas, reduzir erros comuns e jogar de forma mais estrategica.",
        "Nao se trata de controlar o acaso. Trata-se de jogar com inteligencia.",
    ]

    chapters = [
        (
            "CAPITULO 1 - A MENTALIDADE DA MAIORIA",
            [
                "A maioria das pessoas joga sempre do mesmo jeito. Escolhe numeros aleatorios, repete jogos antigos, usa datas pessoais ou confia apenas na sorte.",
                "Esse comportamento nao e estrategico. E emocional.",
                "Decisoes tomadas sem criterio geram sempre o mesmo resultado: imprevisibilidade.",
                "Pessoas que tomam decisoes melhores nao eliminam o acaso, mas reduzem erros, organizam escolhas e criam padroes conscientes.",
                "GENOMA comeca pela mudanca de mentalidade.",
            ],
        ),
        (
            "CAPITULO 2 - O PAPEL DA INTELIGENCIA ARTIFICIAL",
            [
                "A inteligencia artificial nao preve resultados. Ela analisa informacoes.",
                "Quando utilizada corretamente, a IA pode organizar combinacoes, evitar padroes repetitivos, reduzir escolhas obvias e diminuir vieses humanos.",
                "Ela nao substitui sua decisao. Ela apoia sua decisao.",
                "GENOMA utiliza a inteligencia artificial como um assistente logico, capaz de gerar apostas com base em criterios claros, e nao em impulsos.",
            ],
        ),
        (
            "CAPITULO 3 - PERFIS E PROMPTS ESTRATEGICOS",
            [
                "IMPORTANTE: os prompts abaixo sao educativos e nao revelam metodos internos do GENOMA. Eles servem para desenvolver consciencia estrategica.",
            ],
        ),
    ]

    story.append(Paragraph("INTRODUCAO", styles["ChapterTitle"]))
    for paragraph in intro:
        story.append(Paragraph(paragraph, styles["BodyTextLarge"]))

    for title, paragraphs in chapters:
        story.append(PageBreak())
        story.append(Paragraph(title, styles["ChapterTitle"]))
        for paragraph in paragraphs:
            story.append(Paragraph(paragraph, styles["BodyTextLarge"]))

    prompts = [
        [
            "Iniciante",
            "Organizar escolhas e entender padroes comuns.",
            "Explique de forma simples quais sao os erros mais comuns que as pessoas cometem ao escolher numeros para jogos de loteria e como evitar decisoes emocionais.",
        ],
        [
            "Basico",
            "Criar jogos mais equilibrados.",
            "Gere combinacoes numericas equilibradas para um jogo de 6 numeros entre 1 e 60, evitando sequencias obvias, repeticoes simples e padroes populares.",
        ],
        [
            "Intermediario",
            "Reduzir vieses humanos.",
            "Crie combinacoes numericas diversificadas considerando equilibrio entre numeros altos e baixos, pares e impares, evitando datas e sequencias consecutivas.",
        ],
        [
            "Avancado",
            "Refinar decisoes estrategicas.",
            "Organize combinacoes numericas utilizando criterios de diversidade, exclusao de padroes populares e geracao de jogos unicos, sem repetir estruturas comuns.",
        ],
    ]
    table = Table(
        [[Paragraph("<b>Perfil</b>", styles["Prompt"]), Paragraph("<b>Objetivo</b>", styles["Prompt"]), Paragraph("<b>Prompt</b>", styles["Prompt"])]]
        + [[Paragraph(a, styles["Prompt"]), Paragraph(b, styles["Prompt"]), Paragraph(c, styles["Prompt"])] for a, b, c in prompts],
        colWidths=[3.2 * cm, 4.1 * cm, 8.2 * cm],
    )
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#dff8ea")),
                ("BOX", (0, 0), (-1, -1), 0.7, colors.HexColor("#b7c8bf")),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#d4ddd8")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 7),
                ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(Spacer(1, 0.4 * cm))
    story.append(table)

    story.append(PageBreak())
    story.append(Paragraph("CAPITULO 4 - COMO PENSAR COMO O GENOMA", styles["ChapterTitle"]))
    for paragraph in [
        "A inteligencia artificial executa aquilo que voce solicita. Por isso, saber pedir e mais importante do que apenas gerar numeros.",
        "GENOMA nao entrega respostas prontas. Ele ensina voce a decidir melhor.",
        "Jogos conscientes nao eliminam o acaso. Eles eliminam decisoes mal feitas.",
    ]:
        story.append(Paragraph(paragraph, styles["BodyTextLarge"]))

    story.append(PageBreak())
    story.append(Paragraph("CAPITULO 5 - O MAIOR ERRO", styles["ChapterTitle"]))
    for paragraph in [
        "O maior erro e acreditar que existe formula infalivel.",
        "Nao existe.",
        "Quem promete ganhos garantidos mente. Quem oferece logica, transparencia e consciencia esta sendo honesto.",
        "GENOMA se posiciona do lado da responsabilidade.",
    ]:
        story.append(Paragraph(paragraph, styles["BodyTextLarge"]))

    story.append(Spacer(1, 1 * cm))
    story.append(Paragraph("Sonhar e humano. Analisar e estrategico.", styles["CenterNote"]))
    story.append(Paragraph("GENOMA - A inteligencia por tras das decisoes", styles["CenterNote"]))

    story.append(PageBreak())
    story.append(Paragraph("AVISO LEGAL", styles["ChapterTitle"]))
    for paragraph in [
        "Este material tem finalidade exclusivamente educacional.",
        "Nao existe garantia de ganhos em jogos de azar.",
        "Resultados dependem de fatores aleatorios.",
        "Utilize as informacoes de forma consciente e responsavel.",
    ]:
        story.append(Paragraph(paragraph, styles["BodyTextLarge"]))

    doc = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
        title="GENOMA - Ebook Educacional",
        author="GENOMA",
    )
    doc.build(story, onFirstPage=cover, onLaterPages=footer)
    print(OUTPUT)


if __name__ == "__main__":
    build_pdf()
