from io import BytesIO
from playwright.sync_api import sync_playwright, expect
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import ImageReader
from PIL import Image, ImageDraw
import base64

img = Image.new("RGB", (700,300), "white")
ImageDraw.Draw(img).text((10,20), "SYNTHETIC SOAP", fill="black")
def picture(fmt):
    b=BytesIO()
    img.save(b,fmt)
    return b.getvalue()
def pdf(scan):
    b=BytesIO()
    c=Canvas(b)
    if scan:
        c.drawImage(ImageReader(img),0,300,width=500,height=200)
    else:
        for i in range(6):
            c.drawString(10,700-i*30,"SYNTHETIC SOAP examination patient 001")
    c.save()
    return b.getvalue()

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={"width":1350,"height":900},device_scale_factor=0.6)
    page.set_default_timeout(7000)
    page.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.copied=s}})")
    page.goto("http://127.0.0.1:3147/register")
    page.locator("input[type=email]").fill("fixture@example.test")
    page.locator("input[type=password]").fill("fixture-password")
    page.get_by_role("button",name="Daftar",exact=True).click()
    page.locator(".drop").wait_for()
    for fmt in ["png","jpeg","webp","paste","digital","scan"]:
        if fmt=="paste":
            page.evaluate("""s=>{const d=new DataTransfer();d.items.add(new File([Uint8Array.from(atob(s),c=>c.charCodeAt(0))],"paste.png",{type:"image/png"}));window.dispatchEvent(new ClipboardEvent("paste",{clipboardData:d}))}""",base64.b64encode(picture("PNG")).decode())
        else:
            doc=fmt in ["digital","scan"]
            page.locator("input[type=file]").set_input_files(dict(name="case."+("pdf" if doc else fmt),mimeType="application/pdf" if doc else "image/"+fmt,buffer=pdf(fmt=="scan") if doc else picture(fmt)))
        page.locator("input[type=checkbox]").check()
        with page.expect_response("**/api/clinical-synthesize") as event:
            page.get_by_text("Ekstrak ke Form UKP").click()
        assert event.value.ok,event.value.text()
        expect(page.locator("#no_rekam_medis")).to_have_value("001-"+(fmt if fmt in ["scan","digital"] else "image"))
        expect(page.locator(".item textarea")).to_have_count(19)
        expect(page.locator("#inisial_pasien")).to_have_value("AR")
        expect(page.locator(".sticky-head strong")).to_contain_text("0 / 19")
        assert all(page.locator(".item textarea").evaluate_all("els=>els.map(e=>e.value.trim())"))
        page.locator(".item .copy").first.click()
        expect(page.locator(".sticky-head strong")).to_contain_text("1 / 19")
        print(fmt,"OK")
    page.screenshot(path="node_modules/ukp.png")
    for card in page.locator(".item").all():
        value=card.locator("textarea").input_value().strip()
        card.locator(".copy").click()
        expect(card.locator(".copy")).to_have_text("Copied!")
        assert page.evaluate("window.copied")==value and "Review allergy" not in value
    expect(page.locator(".sticky-head strong")).to_contain_text("19 / 19")
    page.locator("#anamnesis").fill("New text")
    expect(page.locator(".sticky-head strong")).to_contain_text("18 / 19")
    page.get_by_text("Reset Status Copy").click()
    expect(page.locator(".sticky-head strong")).to_contain_text("0 / 19")
    page.get_by_text("Copy Semua Ringkasan").click()
    assert "Anamnesis: New text" in page.evaluate("window.copied")
    page.get_by_text("Muat contoh SIMKES").click()
    expect(page.locator(".sticky-head strong")).to_contain_text("0 / 19")
    page.get_by_text("Simpan draf lokal").click()
    expect(page.locator("aside [role=status]")).to_contain_text("tersimpan")
    page.set_viewport_size({"width":390,"height":844})
    page.wait_for_timeout(350)
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    print("19 copy checks, edits, reset, summary, sample, save, mobile OK")
    browser.close()

