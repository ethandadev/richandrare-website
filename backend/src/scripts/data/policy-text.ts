/**
 * Terms of sale, privacy policy and cookie notice. These are working drafts written from what the shop does
 * (Beyond Diamond Limited, prices in HKD, payment by Stripe, free insured delivery, buyer pays import duties,
 * all sales final). They are not legal advice. The pages are flagged "needs review" in the admin, which only
 * staff see; a lawyer or the owners should read them before the shop takes real orders.
 */
type Locale = "en" | "zh-HK" | "zh-CN" | "fr-FR" | "es-ES" | "ja-JP"

export const TERMS: Record<Locale, string> = {
  en: `These terms apply to every order placed on richandrare.hk. The seller is Beyond Diamond Limited, a company registered in Hong Kong, trading as Rich & Rare.

## Prices and payment

Prices are in Hong Kong dollars (HKD) and include delivery. Import duties and taxes outside Hong Kong are not included and are paid by the buyer, as set out on the [delivery and import duties](/en/info/delivery) page. Payment is taken when you place the order, by card, Apple Pay or Google Pay, through Stripe.

## Your order

Your order is accepted when we send you an order confirmation email. If we cannot supply a piece, we will tell you and refund everything you paid for it.

## Made to order pieces

Some pieces are made for you after you order. Their lead time is shown on the product page and in your bag. A lead time is an estimate, not a fixed date.

## Delivery

Delivery is free. Each parcel is sent by insured courier and needs a signature. We are responsible for the parcel until it is delivered to you.

## No returns or refunds

All sales are final. We do not accept returns and we do not give refunds or exchanges. See the [returns](/en/info/returns) page. This does not limit any right you have under the law that applies to you.

## A piece that arrives damaged or is not what you ordered

Write to cs@richandrare.com with your order number and photos as soon as you receive the parcel, and we will put it right.

## Descriptions and photos

We describe each piece as accurately as we can. Colours can look different on different screens, and sizes and weights can vary slightly from one piece to the next.

## Law

These terms are governed by the law of Hong Kong, and the courts of Hong Kong can hear disputes about them.

## Contact

Beyond Diamond Limited, cs@richandrare.com.`,
  "zh-HK": `本條款適用於在 richandrare.hk 下達的所有訂單。賣方為 Beyond Diamond Limited，一間於香港註冊的公司，以 Rich & Rare 名義經營。

## 價格及付款

價格以港元（HKD）標示，已包含送貨費用。香港以外地區的進口關稅及稅項不包括在內，由買方支付，詳見[送貨及進口關稅](/zh-hk/info/delivery)頁面。款項於你下單時透過 Stripe 以信用卡、Apple Pay 或 Google Pay 收取。

## 你的訂單

當我們向你發出訂單確認電郵時，訂單即告接納。如我們未能供應某件作品，會通知你，並退還你就該作品支付的全部款項。

## 訂製作品

部分作品會在你下單後為你製作。製作時間會列於產品頁及購物袋。製作時間只是預計，並非固定日期。

## 送貨

送貨免費。每個包裹均以投保速遞寄出，送達時須簽收。包裹送到你手上之前，由我們負責。

## 概不退換

所有銷售一經完成，概不退換。我們不接受退貨，亦不提供退款或換貨。詳見[退貨及退款](/zh-hk/info/returns)頁面。本條款不限制你根據適用法律享有的任何權利。

## 作品收到時已損壞或與訂單不符

請於收到包裹後盡快寫信至 cs@richandrare.com，並附上訂單編號及照片，我們會妥善處理。

## 描述及照片

我們盡力準確描述每件作品。顏色在不同螢幕上可能有所差異，各件作品的尺寸及重量亦可能略有不同。

## 適用法律

本條款受香港法律管轄，香港法院可審理與本條款有關的爭議。

## 聯絡我們

Beyond Diamond Limited，cs@richandrare.com。`,
  "zh-CN": `本条款适用于在 richandrare.hk 下达的所有订单。卖方为 Beyond Diamond Limited，一家在香港注册的公司，以 Rich & Rare 名义经营。

## 价格及付款

价格以港元（HKD）标示，已包含配送费用。香港以外地区的进口关税及税费不包括在内，由买方支付，详见[配送及进口关税](/zh-cn/info/delivery)页面。款项在你下单时通过 Stripe 以银行卡、Apple Pay 或 Google Pay 收取。

## 你的订单

当我们向你发出订单确认邮件时，订单即被接受。如我们无法供应某件作品，会通知你，并退还你为该作品支付的全部款项。

## 定制作品

部分作品会在你下单后为你制作。制作时间会列在产品页和购物袋中。制作时间只是预计，并非固定日期。

## 配送

配送免费。每个包裹均以投保快递寄出，送达时须签收。包裹送到你手上之前，由我们负责。

## 概不退换

所有销售一经完成，概不退换。我们不接受退货，也不提供退款或换货。详见[退货及退款](/zh-cn/info/returns)页面。本条款不限制你根据适用法律享有的任何权利。

## 作品收到时已损坏或与订单不符

请在收到包裹后尽快发邮件至 cs@richandrare.com，并附上订单编号和照片，我们会妥善处理。

## 描述及照片

我们尽力准确描述每件作品。颜色在不同屏幕上可能有所差异，各件作品的尺寸和重量也可能略有不同。

## 适用法律

本条款受香港法律管辖，香港法院可审理与本条款有关的争议。

## 联系我们

Beyond Diamond Limited，cs@richandrare.com。`,
  "fr-FR": `Ces conditions s'appliquent à toute commande passée sur richandrare.hk. Le vendeur est Beyond Diamond Limited, société immatriculée à Hong Kong, exerçant sous le nom Rich & Rare.

## Prix et paiement

Les prix sont en dollars de Hong Kong (HKD) et incluent la livraison. Les droits de douane et taxes d'importation hors de Hong Kong ne sont pas inclus et sont à la charge de l'acheteur, comme indiqué sur la page [livraison et droits de douane](/fr/info/delivery). Le paiement est prélevé au moment de la commande, par carte, Apple Pay ou Google Pay, via Stripe.

## Votre commande

Votre commande est acceptée lorsque nous vous envoyons un e-mail de confirmation. Si nous ne pouvons pas fournir une pièce, nous vous le dirons et nous vous rembourserons l'intégralité de ce que vous avez payé pour elle.

## Pièces réalisées sur commande

Certaines pièces sont réalisées pour vous après votre commande. Le délai est indiqué sur la page de la pièce et dans votre panier. Il s'agit d'une estimation, pas d'une date fixe.

## Livraison

La livraison est offerte. Chaque colis part par coursier avec assurance et nécessite une signature. Nous sommes responsables du colis jusqu'à sa remise.

## Ni retour ni remboursement

Toutes les ventes sont définitives. Nous n'acceptons pas les retours et nous n'accordons ni remboursement ni échange. Voir la page [retours](/fr/info/returns). Cela ne limite aucun droit que vous confère la loi qui vous est applicable.

## Une pièce arrivée endommagée ou différente de votre commande

Écrivez à cs@richandrare.com avec votre numéro de commande et des photos dès la réception du colis, et nous réglerons le problème.

## Descriptions et photos

Nous décrivons chaque pièce aussi fidèlement que possible. Les couleurs peuvent varier selon les écrans, et les dimensions et poids peuvent différer légèrement d'une pièce à l'autre.

## Droit applicable

Ces conditions sont régies par le droit de Hong Kong, et les tribunaux de Hong Kong peuvent connaître des litiges qui s'y rapportent.

## Contact

Beyond Diamond Limited, cs@richandrare.com.`,
  "es-ES": `Estas condiciones se aplican a todos los pedidos realizados en richandrare.hk. El vendedor es Beyond Diamond Limited, una sociedad registrada en Hong Kong que opera como Rich & Rare.

## Precios y pago

Los precios están en dólares de Hong Kong (HKD) e incluyen el envío. Los aranceles e impuestos de importación fuera de Hong Kong no están incluidos y los paga el comprador, como se explica en la página de [envío y aranceles](/es/info/delivery). El pago se cobra al hacer el pedido, con tarjeta, Apple Pay o Google Pay, a través de Stripe.

## Tu pedido

Tu pedido se acepta cuando te enviamos el correo de confirmación. Si no podemos suministrar una pieza, te lo diremos y te reembolsaremos todo lo que pagaste por ella.

## Piezas hechas por encargo

Algunas piezas se fabrican para ti después de tu pedido. El plazo aparece en la página de la pieza y en tu cesta. Es una estimación, no una fecha fija.

## Envío

El envío es gratuito. Cada paquete se envía con mensajería asegurada y requiere firma. Somos responsables del paquete hasta que te lo entregan.

## Sin devoluciones ni reembolsos

Todas las ventas son definitivas. No aceptamos devoluciones ni ofrecemos reembolsos o cambios. Consulta la página de [devoluciones](/es/info/returns). Esto no limita ningún derecho que te otorgue la ley que te sea aplicable.

## Una pieza que llega dañada o no es la que pediste

Escribe a cs@richandrare.com con tu número de pedido y fotos en cuanto recibas el paquete, y lo solucionaremos.

## Descripciones y fotos

Describimos cada pieza con la mayor exactitud posible. Los colores pueden verse distintos según la pantalla, y las medidas y los pesos pueden variar ligeramente de una pieza a otra.

## Ley aplicable

Estas condiciones se rigen por la ley de Hong Kong, y los tribunales de Hong Kong pueden conocer de las disputas relacionadas con ellas.

## Contacto

Beyond Diamond Limited, cs@richandrare.com.`,
  "ja-JP": `本条件は、richandrare.hk でのすべてのご注文に適用されます。販売者は、香港で登記された会社 Beyond Diamond Limited で、Rich & Rare の名称で営業しています。

## 価格とお支払い

価格は香港ドル（HKD）で表示しており、配送料を含みます。香港以外での輸入関税と税金は含まれておらず、[配送と輸入関税](/ja/info/delivery)のページのとおり購入者のご負担となります。お支払いはご注文時に、クレジットカード、Apple Pay、Google Payのいずれかで、Stripeを通じて行われます。

## ご注文

ご注文確認メールをお送りした時点で、ご注文が成立します。作品をご用意できない場合はご連絡し、その作品についてお支払いいただいた全額を返金します。

## オーダーメイドの作品

一部の作品は、ご注文後に制作します。制作期間は商品ページとバッグに表示します。制作期間は目安であり、確定した日付ではありません。

## 配送

配送料は無料です。各荷物は保険付きの宅配便で送り、受け取りには署名が必要です。荷物がお客様に届くまでは、当社が責任を負います。

## 返品・返金はお受けしていません

販売はすべて確定です。返品はお受けしておらず、返金や交換も承っておりません。[返品と返金](/ja/info/returns)のページをご覧ください。これは、お客様に適用される法律上の権利を制限するものではありません。

## 破損していた場合、またはご注文と異なる作品が届いた場合

荷物を受け取りましたら、できるだけ早く、ご注文番号と写真を添えて cs@richandrare.com までご連絡ください。対応いたします。

## 説明と写真

各作品は、できる限り正確に説明しています。色は画面によって見え方が異なることがあり、サイズや重さは作品ごとにわずかに異なる場合があります。

## 準拠法

本条件は香港の法律に準拠し、本条件に関する紛争は香港の裁判所で審理されることがあります。

## お問い合わせ

Beyond Diamond Limited、cs@richandrare.com。`,
}

export const PRIVACY: Record<Locale, string> = {
  en: `This policy explains what personal data Beyond Diamond Limited, trading as Rich & Rare, collects through richandrare.hk and how we use it. We handle personal data in line with the Personal Data (Privacy) Ordinance of Hong Kong.

## What we collect

When you order: your name, email address, phone number, delivery and billing address, and what you ordered. When you create an account: your name, email address, a password (stored in scrambled form, so we cannot read it) and your wish list. When you ask for an appointment: your name, contact details, the boutique and time you ask for, and your message. Our servers also record your IP address and the pages requested, to keep the site secure.

## Why we use it

To take and deliver your order, take payment, email you about your order, answer your questions, keep your appointment, prevent fraud and misuse of the site, and keep the records the law requires. We send marketing email only if you tick the box yourself, and you can stop it at any time.

## Who receives it

Stripe takes payment: your card details go to Stripe and never reach our servers. Couriers receive your name, address and phone number to deliver your parcel. Cloudflare protects the site and runs the security check on sign-in and checkout. Other service providers host the site and send our emails. We do not sell your data. Some of these providers are outside Hong Kong, so your data can be sent abroad.

## How long we keep it

We keep order records for as long as accounting, tax and legal rules require. We keep your account until you ask us to delete it.

## Your rights

You can ask to see the personal data we hold about you, ask us to correct it, or ask us to delete your account. Write to cs@richandrare.com and we will reply within 40 days.

## Cookies

See the [cookie notice](/en/info/cookies).`,
  "zh-HK": `本政策說明 Beyond Diamond Limited（以 Rich & Rare 名義經營）透過 richandrare.hk 收集哪些個人資料，以及如何使用。我們按照香港《個人資料（私隱）條例》處理個人資料。

## 我們收集的資料

下單時：你的姓名、電郵地址、電話號碼、送貨及賬單地址，以及所訂購的作品。建立帳戶時：你的姓名、電郵地址、密碼（以加密形式儲存，我們無法讀取）及心願清單。預約時：你的姓名、聯絡資料、所選店舖及時間，以及你的留言。為保障網站安全，我們的伺服器亦會記錄你的 IP 地址及所瀏覽的頁面。

## 使用目的

處理及送出你的訂單、收取款項、以電郵通知訂單情況、回覆你的查詢、保留你的預約、防止欺詐及濫用網站，以及保存法律規定的紀錄。只有在你自行勾選時，我們才會發送推廣電郵，你可隨時取消。

## 資料接收方

Stripe 負責收款：你的信用卡資料會傳送至 Stripe，不會傳送至我們的伺服器。速遞公司會取得你的姓名、地址及電話號碼以送遞包裹。Cloudflare 負責保護網站，並在登入及結帳時進行安全檢查。其他服務供應商負責網站託管及發送我們的電郵。我們不會出售你的資料。部分供應商位於香港以外，因此你的資料可能會被傳送至境外。

## 保留期限

我們按會計、稅務及法律規定的期限保存訂單紀錄。你的帳戶會保留至你要求刪除為止。

## 你的權利

你可要求查閱我們持有的你的個人資料、要求更正，或要求刪除你的帳戶。請寫信至 cs@richandrare.com，我們會在 40 日內回覆。

## Cookie

請參閱 [Cookie 聲明](/zh-hk/info/cookies)。`,
  "zh-CN": `本政策说明 Beyond Diamond Limited（以 Rich & Rare 名义经营）通过 richandrare.hk 收集哪些个人信息，以及如何使用。我们按照香港《个人资料（私隐）条例》处理个人信息。

## 我们收集的信息

下单时：你的姓名、电子邮箱、电话号码、收货及账单地址，以及所订购的作品。创建账户时：你的姓名、电子邮箱、密码（以加密形式存储，我们无法读取）及心愿单。预约时：你的姓名、联系方式、所选店铺及时间，以及你的留言。为保障网站安全，我们的服务器还会记录你的 IP 地址及所访问的页面。

## 使用目的

处理并送出你的订单、收取款项、以邮件通知订单情况、回复你的咨询、保留你的预约、防止欺诈及滥用网站，以及保存法律要求的记录。只有在你自行勾选时，我们才会发送营销邮件，你可随时取消。

## 信息接收方

Stripe 负责收款：你的银行卡信息会发送给 Stripe，不会传送到我们的服务器。快递公司会获得你的姓名、地址和电话号码以递送包裹。Cloudflare 负责保护网站，并在登录和结账时进行安全检查。其他服务提供商负责网站托管及发送我们的邮件。我们不会出售你的信息。部分提供商位于香港以外，因此你的信息可能会被传送到境外。

## 保存期限

我们按会计、税务及法律规定的期限保存订单记录。你的账户会保留至你要求删除为止。

## 你的权利

你可要求查阅我们持有的你的个人信息、要求更正，或要求删除你的账户。请发邮件至 cs@richandrare.com，我们会在 40 日内回复。

## Cookie

请参阅 [Cookie 声明](/zh-cn/info/cookies)。`,
  "fr-FR": `Cette politique explique quelles données personnelles Beyond Diamond Limited, exerçant sous le nom Rich & Rare, collecte via richandrare.hk et comment nous les utilisons. Nous traitons les données personnelles conformément à l'ordonnance de Hong Kong sur les données personnelles (vie privée).

## Ce que nous collectons

Lorsque vous commandez : votre nom, votre adresse e-mail, votre numéro de téléphone, vos adresses de livraison et de facturation, et ce que vous avez commandé. Lorsque vous créez un compte : votre nom, votre adresse e-mail, un mot de passe (conservé sous forme chiffrée, que nous ne pouvons donc pas lire) et votre liste de souhaits. Lorsque vous demandez un rendez-vous : votre nom, vos coordonnées, la boutique et l'horaire demandés, et votre message. Nos serveurs enregistrent aussi votre adresse IP et les pages demandées, afin de protéger le site.

## Pourquoi nous les utilisons

Pour prendre et livrer votre commande, encaisser le paiement, vous écrire au sujet de votre commande, répondre à vos questions, honorer votre rendez-vous, prévenir la fraude et les abus, et conserver les documents exigés par la loi. Nous n'envoyons de courriels marketing que si vous cochez vous-même la case, et vous pouvez vous désabonner à tout moment.

## Qui les reçoit

Stripe encaisse le paiement : les données de votre carte vont à Stripe et n'arrivent jamais sur nos serveurs. Les transporteurs reçoivent votre nom, votre adresse et votre numéro de téléphone pour livrer le colis. Cloudflare protège le site et réalise la vérification de sécurité à la connexion et au paiement. D'autres prestataires hébergent le site et envoient nos e-mails. Nous ne vendons pas vos données. Certains de ces prestataires se trouvent hors de Hong Kong : vos données peuvent donc être transférées à l'étranger.

## Combien de temps nous les conservons

Nous conservons les documents de commande aussi longtemps que l'exigent les règles comptables, fiscales et légales. Nous conservons votre compte jusqu'à ce que vous demandiez sa suppression.

## Vos droits

Vous pouvez demander à consulter les données personnelles que nous détenons sur vous, à les faire corriger ou à faire supprimer votre compte. Écrivez à cs@richandrare.com : nous répondrons sous 40 jours.

## Cookies

Voir l'[avis sur les cookies](/fr/info/cookies).`,
  "es-ES": `Esta política explica qué datos personales recoge Beyond Diamond Limited, que opera como Rich & Rare, a través de richandrare.hk y cómo los usamos. Tratamos los datos personales conforme a la Ordenanza de Datos Personales (Privacidad) de Hong Kong.

## Qué recogemos

Al hacer un pedido: tu nombre, correo electrónico, número de teléfono, direcciones de entrega y de facturación, y lo que has pedido. Al crear una cuenta: tu nombre, correo electrónico, una contraseña (guardada de forma cifrada, por lo que no podemos leerla) y tu lista de deseos. Al pedir una cita: tu nombre, datos de contacto, la boutique y la hora que pides, y tu mensaje. Nuestros servidores también registran tu dirección IP y las páginas solicitadas, para mantener el sitio seguro.

## Para qué lo usamos

Para tramitar y entregar tu pedido, cobrar el pago, escribirte sobre tu pedido, responder a tus preguntas, mantener tu cita, prevenir el fraude y el uso indebido del sitio, y conservar los registros que exige la ley. Solo enviamos correos de marketing si marcas tú la casilla, y puedes darte de baja cuando quieras.

## Quién lo recibe

Stripe cobra el pago: los datos de tu tarjeta van a Stripe y nunca llegan a nuestros servidores. Las empresas de mensajería reciben tu nombre, dirección y teléfono para entregar el paquete. Cloudflare protege el sitio y realiza la comprobación de seguridad al iniciar sesión y al pagar. Otros proveedores alojan el sitio y envían nuestros correos. No vendemos tus datos. Algunos de estos proveedores están fuera de Hong Kong, por lo que tus datos pueden enviarse al extranjero.

## Cuánto tiempo los conservamos

Conservamos los registros de pedidos durante el tiempo que exijan las normas contables, fiscales y legales. Conservamos tu cuenta hasta que nos pidas eliminarla.

## Tus derechos

Puedes pedir ver los datos personales que tenemos sobre ti, pedir que los corrijamos o pedir que eliminemos tu cuenta. Escribe a cs@richandrare.com y responderemos en un plazo de 40 días.

## Cookies

Consulta el [aviso de cookies](/es/info/cookies).`,
  "ja-JP": `本ポリシーは、Beyond Diamond Limited（Rich & Rareの名称で営業）が richandrare.hk を通じてどのような個人情報を収集し、どのように使用するかを説明するものです。個人情報は、香港の個人データ（プライバシー）条例に沿って取り扱います。

## 収集する情報

ご注文時：お名前、メールアドレス、電話番号、お届け先と請求先の住所、ご注文内容。アカウント作成時：お名前、メールアドレス、パスワード（暗号化して保存するため、当社では読み取れません）、お気に入りリスト。ご予約時：お名前、連絡先、ご希望のブティックと日時、メッセージ。サイトの安全を保つため、当社のサーバーはIPアドレスとアクセスされたページも記録します。

## 使用目的

ご注文の処理とお届け、お支払いの受領、ご注文に関するメールのお送り、お問い合わせへの回答、ご予約の管理、不正利用の防止、法令で求められる記録の保管。マーケティングメールは、お客様ご自身でチェックを入れた場合にのみお送りし、いつでも配信を停止できます。

## 提供先

お支払いはStripeが処理します。カード情報はStripeに送られ、当社のサーバーには届きません。配送業者には、荷物のお届けのためにお名前、住所、電話番号が渡されます。Cloudflareはサイトを保護し、ログインとチェックアウトでセキュリティチェックを行います。そのほかの事業者が、サイトのホスティングとメール送信を担当します。個人情報を販売することはありません。これらの事業者の一部は香港の外にあるため、お客様の情報が海外に送られる場合があります。

## 保管期間

注文記録は、会計、税務、法令で求められる期間保管します。アカウントは、お客様が削除をご希望になるまで保管します。

## お客様の権利

当社が保有するお客様の個人情報の開示、訂正、アカウントの削除を請求できます。cs@richandrare.com までご連絡ください。40日以内に回答します。

## Cookie

[Cookieについて](/ja/info/cookies)をご覧ください。`,
}

export const COOKIES: Record<Locale, string> = {
  en: `We use only the cookies the shop needs to work: your bag, your language and your sign-in. Cloudflare, which protects the site, and the security check on sign-in and checkout can also set a cookie to tell people from automated traffic. We do not use advertising or analytics cookies.`,
  "zh-HK": `我們只使用網店運作所需的 Cookie：你的購物袋、語言及登入狀態。保護網站的 Cloudflare，以及登入和結帳時的安全檢查，亦可能設置 Cookie 以分辨真人與自動程式。我們不使用廣告或分析 Cookie。`,
  "zh-CN": `我们只使用网店运行所需的 Cookie：你的购物袋、语言和登录状态。保护网站的 Cloudflare，以及登录和结账时的安全检查，也可能设置 Cookie 以区分真人与自动程序。我们不使用广告或分析 Cookie。`,
  "fr-FR": `Nous n'utilisons que les cookies nécessaires au fonctionnement de la boutique : votre panier, votre langue et votre connexion. Cloudflare, qui protège le site, et la vérification de sécurité à la connexion et au paiement peuvent aussi déposer un cookie pour distinguer les personnes du trafic automatisé. Nous n'utilisons pas de cookies publicitaires ni de mesure d'audience.`,
  "es-ES": `Solo usamos las cookies que la tienda necesita para funcionar: tu cesta, tu idioma y tu inicio de sesión. Cloudflare, que protege el sitio, y la comprobación de seguridad al iniciar sesión y al pagar también pueden instalar una cookie para distinguir a las personas del tráfico automático. No usamos cookies publicitarias ni de analítica.`,
  "ja-JP": `当サイトでは、ショップの動作に必要なCookie（バッグ、言語、ログイン状態）のみを使用しています。サイトを保護するCloudflareと、ログインおよびチェックアウト時のセキュリティチェックも、人と自動アクセスを見分けるためにCookieを設定することがあります。広告用やアナリティクス用のCookieは使用していません。`,
}

/** Care page: the old title promised a warranty the page never described. */
export const CARE_TITLE: Record<Locale, string> = {
  en: "Care and servicing",
  "zh-HK": "保養及清潔",
  "zh-CN": "保养及清洁",
  "fr-FR": "Entretien et nettoyage",
  "es-ES": "Cuidado y limpieza",
  "ja-JP": "お手入れとクリーニング",
}

/** The payments answer on the questions page, without "at launch / will follow". */
export const FAQ_PAYMENT: Record<Locale, string> = {
  en: "Cards, Apple Pay and Google Pay are accepted. Alipay and WeChat Pay are not available yet.",
  "zh-HK": "接受信用卡、Apple Pay 及 Google Pay。暫不支援支付寶及微信支付。",
  "zh-CN": "接受银行卡、Apple Pay 和 Google Pay。暂不支持支付宝和微信支付。",
  "fr-FR": "La carte bancaire, Apple Pay et Google Pay sont acceptés. Alipay et WeChat Pay ne sont pas encore disponibles.",
  "es-ES": "Se aceptan tarjeta, Apple Pay y Google Pay. Alipay y WeChat Pay todavía no están disponibles.",
  "ja-JP": "クレジットカード、Apple Pay、Google Payをご利用いただけます。AlipayとWeChat Payはまだご利用いただけません。",
}
