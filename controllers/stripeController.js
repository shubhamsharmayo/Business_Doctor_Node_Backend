import dotenv from "dotenv";
dotenv.config();

import Stripe from "stripe";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const createSubscription = async (req, res) => {
  const plan = req.body.plan;

  if (!plan) {
    return res.send("Subscription plan not found");
  }

  let priceId;

  switch (plan.toLowerCase()) {
    case "start":
      priceId = "price_1S0fmxRXnjeDilLnLEcDxw0O";

      break;

    case "pro":
      priceId = "price_1S0fnMRXnjeDilLntsMOW1te";
      break;
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.BASE_URL}/cancel`,
    });

    // 👉 Send user to Stripe checkout
    return res.json({ id: session.id });
  } catch (error) {
    console.error("Stripe error:", error.message);
    return res.status(500).send("An error occurred creating the session.");
  }
};

const checkSuccess = async (req, res) => {
  const session = await stripe.checkout.sessions.retrieve(req.query.session_id);

  console.log(session);

  res.json(session);
};

const checkCancel = async (req, res) => {
  res.redirect("/");
};

export { createSubscription, checkSuccess, checkCancel };
