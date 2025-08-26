import dotenv from 'dotenv';
dotenv.config();

import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const createSubscription = async (req, res) => {
  const plan = req.query.plan

  if(!plan){
    return res.send('Subscription plan not found')
  }

  // let priceId
  let amount;
  let productName;

  switch (plan.toLowerCase()){
    case 'starter':
      amount = 1000;
      // priceId = 'price_1RxN4GRoAWhD6QEaiCLRTl5u'
      productName = 'Starter Plan';
      break

      case 'pro':
        amount = 2000;
        productName = 'Pro Plan';
        // priceId = 'price_1RxOxdRoAWhD6QEa8SMg93SM'
        break

      default:
        return res.send('Subscription plan not found')

  }


  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: productName,
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.BASE_URL}/api/v1/stripe/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.BASE_URL}/api/v1/stripe/cancel`,
    });

    // 👉 Send user to Stripe checkout
    return res.redirect(session.url);
  } catch (error) {
    console.error('Stripe error:', error.message);
    return res.status(500).send('An error occurred creating the session.');
  }
};

const checkSuccess = async (req, res) => {
  const session = await stripe.checkout.sessions.retrieve(req.query.session_id);

  console.log(session) 

  res.send('Subscribed successfully')
};

const checkCancel = async (req,res)=> {
  res.redirect('/');
};



export {
  createSubscription,
  checkSuccess,
  checkCancel
};



