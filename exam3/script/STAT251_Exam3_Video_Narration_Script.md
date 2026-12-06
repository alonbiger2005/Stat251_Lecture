# STAT 251 Exam 3 (Final) — From Zero to Exam-Ready
## Locked educational narration and visual script | Target final video: 35–43 minutes

**Sources and scope.** The professor's *Study Guide for Exam 3 – STAT 251* controls what is exam-relevant. Module 7 annotated lectures (linear and logistic regression), Module 8 annotated lectures (experimental design, ANOVA, process control), and the supplied `Final Review.Rmd` provide examples. Original soccer illustrations are identified as teaching analogies, never represented as professor data. The R review includes an alternate GPA fit, Airbnb, and salary examples; **do not mix fitted equations from different datasets**.

**Production convention.** Read aloud **only** text under **NARRATION**. All **ON-SCREEN EQUATIONS**, **VISUAL DIRECTION**, time labels, and this preface are silent production metadata. Narration explicitly explains each symbol in words. Equations are for the video and should be typeset, not sent as raw LaTeX to a voice engine. Keep actual professor example numbers unchanged. Narration pace: clear conversational 145–155 spoken words per minute, with intentional 1–2-second holds after selected worked equations (no long gaps). The actual runtime must be **30:00–45:00**; the final track, not word-count prediction, sets timing.

---

# CHAPTER 01 — The entire course unit in one idea

**NARRATION**

Welcome to your STAT 251 Exam 3 final-exam review. Imagine you have never taken a statistics class before. You are a college soccer goalkeeper, and your coach keeps track of training results. Some days the coach wants to predict how quickly you react to a shot. Other days the coach wants to predict whether a player will save a penalty: yes or no. The coach might compare three different training methods, or monitor reaction times week after week to see whether something has changed. Those four situations connect nearly everything on this exam.

When we predict a **number**, we usually use linear regression. When we predict a **yes-or-no category**, we use logistic regression, which predicts a probability. When we ask whether the average result differs across several training methods, we use an experimental-design approach called ANOVA. And when we watch a process over time to detect unusual changes, we use a control chart. This is the map for the whole video.

Your professor's study guide emphasizes explaining and interpreting results, not just doing arithmetic. In particular, you need to read R output, construct an equation from fitted coefficients, interpret slopes and p-values, understand interactions, and identify the four Western Electric control-chart rules. The professor also explicitly says you will **not** do one-way ANOVA calculations on the final. We will still explain the numerical example so you see why ANOVA works, but your exam priority is interpreting the supplied R output.

One more rule for our examples: I will sometimes use soccer to make the idea intuitive. Whenever I use your professor's own mother-and-father ages, GPA values, Airbnb review, salary, or concrete-strength examples, I will call them the professor or course-material examples and keep those numbers separate. Let's begin with the simplest question: what exactly are we trying to predict?

**ON-SCREEN EQUATIONS (not spoken)**
- Numerical response → linear regression
- Binary categorical response → logistic regression
- Numerical response + categorical treatment groups → ANOVA
- Observations ordered over time → control chart

**VISUAL DIRECTION (not spoken)**
- Four-panel introduction: soccer goalkeeper reaction-time stopwatch; penalty-save yes/no badge; three training cones labeled A/B/C; time-series graph with center line.
- Reveal a decision map that remains a recurring motif for the entire video.

---

# CHAPTER 02 — Response, predictors, and the basic regression line

**NARRATION**

Suppose your coach wants to predict reaction time from the number of hours you spend on reflex training. Reaction time is the **response**, sometimes called the outcome, or y. Training hours is the **predictor**, sometimes called the explanatory variable, or x. The response is what we want to understand. The predictor is what we hope contains useful information about it.

A **simple** regression model uses one predictor. A **multiple** regression model uses two or more predictors. Notice that simple versus multiple has nothing to do with how hard the math feels; it simply counts predictors. And numerical versus categorical describes the kind of thing we are predicting.

Let's draw a scatterplot. Each dot represents one player: training hours horizontally and reaction time vertically. Maybe the dots tend downward as training hours rise. We could summarize that pattern with a straight line. In simple linear regression, the fitted line has the form y-hat equals b-zero plus b-one times x. The hat means predicted, not the actual measurement. B-zero is the intercept, where the line crosses the vertical axis. B-one is the slope.

The slope is the important real-world story. Suppose our made-up soccer model predicts reaction time in seconds as 0.50 minus 0.02 times the number of weekly training hours. For each extra hour, the predicted reaction time drops by 0.02 seconds. That is two hundredths of a second faster. The intercept, 0.50 seconds, is the prediction at zero training hours. The intercept is mathematically defined even when zero is not a realistic situation. That is why the **interpretation needs context and units**.

Now use your professor's actual lecture example. The fitted equation predicts the father's age from the mother's age: seven point three six six nine plus zero point eight eight three seven times the mother's age. If the mother is fifty, the prediction is approximately fifty-one point five five years for the father. If the mother is forty, the fitted mean prediction is approximately forty-two point seven one years. A one-year difference in mothers' ages corresponds to about 0.884 years in the predicted fathers' ages. This is an association, not evidence that one parent's age causes the other parent's age.

In the lecture, the professor also distinguishes predicting **one particular father** from predicting the **mean age of all fathers** whose children's mothers are forty. Both start at the same fitted value, but predicting an individual has more uncertainty. The distinction is prediction interval versus confidence interval for the mean. For this final, understand that concept even if no interval arithmetic is requested.

**ON-SCREEN EQUATIONS (not spoken)**
- `\hat y=b_0+b_1x`
- Soccer analogy (invented): `\widehat{\text{reaction time}}=0.50-0.02(\text{training hours})`
- Professor lecture: `\widehat{\text{father age}}=7.3669+0.8837(\text{mother age})`
- At age 50: `7.3669+0.8837(50)=51.5519`
- At age 40: `7.3669+0.8837(40)=42.7149`

**VISUAL DIRECTION (not spoken)**
- Pitch/scatterplot analogy with a negative slope, then switch to professor-labeled parent-age scatterplot.
- Highlight intercept at x=0; slope as rise/run for a +1 movement; a single prediction dot versus an uncertainty band for group mean.

---

# CHAPTER 03 — Residuals, the least-squares line, and R-squared

**NARRATION**

A prediction will almost never be perfect. The distance between the actual y-value and the predicted y-value is called a **residual**. The formula is actual minus predicted. If a goalkeeper really reacts in 0.42 seconds but the line predicts 0.40, the residual is positive 0.02 seconds. Positive means the observed point sits above the fitted line. Negative means it sits below. Don't reverse the subtraction.

Why does R choose that particular line through the dots? Every possible line makes prediction errors. We want a line with errors that are generally small. But if we simply add residuals, positive and negative values can cancel. Instead, square each residual and add the squares. The resulting number is the **sum of squared errors**, or SSE. The least-squares line chooses the intercept and slope that make SSE as small as possible. A large miss counts especially heavily because it gets squared.

What would happen if we refused to look at training hours at all? We'd predict the same number for everyone: the average reaction time. That is the **naïve model** for a numerical response. It doesn't use any predictors. The proper comparison is therefore: how much variation remains with our fitted line versus how much variation exists around the overall mean?

That leads to R-squared. We take one minus the regression model's SSE divided by the total squared variation around the sample mean. If R-squared is 0.68, the model accounts for about 68 percent of the variation in the observed response values. The remaining variation has not been explained by that fitted model. R-squared does **not** mean 68 percent of predictions are correct, and it does not prove a causal relationship.

In simple linear regression **with an intercept**, R-squared equals the correlation coefficient r squared. R describes direction and strength of the linear association, and it can be positive or negative. R-squared cannot tell the direction because squaring removes the sign. To recover the direction, inspect the slope or r itself.

Your professor's parent-age model has R-squared about 0.6859 and positive r about 0.828. That means roughly 68.59 percent of the variation in fathers' ages is accounted for by the linear association with mothers' ages in those data. It does not mean the remaining 31.41 percent is all random chance; it simply wasn't accounted for by this predictor.

**ON-SCREEN EQUATIONS (not spoken)**
- `e_i=y_i-\hat y_i`
- `\mathrm{SSE}=\sum_i(y_i-\hat y_i)^2`
- `\mathrm{SST}=\sum_i(y_i-\bar y)^2`
- `R^2=1-\mathrm{SSE}/\mathrm{SST}`
- For simple linear regression with intercept: `R^2=r^2`, `b_1=r(s_y/s_x)`, `b_0=\bar y-b_1\bar x`
- Professor: `R^2=0.6859`, `r\approx+0.828`

**VISUAL DIRECTION (not spoken)**
- Draw vertical residual arrows; show positive/negative areas cancel, then become positive squares.
- Morph naïve horizontal mean line into best-fit line; visually compare squared residuals; reveal the explained/remaining share as a bar.

---

# CHAPTER 04 — Reading the R summary: significance versus useful prediction

**NARRATION**

R output can look intimidating, but most of the important words repeat. Find the **Coefficients** section. The `Estimate` column tells you the fitted intercept and slopes. `Std. Error` measures how uncertain each estimated coefficient is. The `t value` compares an estimate with its own standard error, and `Pr(>|t|)` gives the corresponding two-sided p-value. This is a test of whether that coefficient could plausibly be zero in the population.

For a slope, the familiar hypotheses are: H-zero, the true slope is zero; H-a, the true slope is not zero. If the slope p-value is very small compared with the given significance level alpha, reject a zero slope. You have evidence of a relationship after accounting for the other predictors included in the model. That does **not** automatically mean strong prediction, important practical impact, or causation.

Now find the **F-statistic** near the bottom of the linear regression summary. Its overall p-value asks whether the model, considered as a whole, provides statistically significant improvement over the naïve mean-only model. In simple regression, model significance and slope significance are closely linked. With several predictors, the whole model can be significant even when some individual predictors are not.

Also find `Multiple R-squared`. That says how much observed variation was accounted for by the fitted model. And find `Residual standard error`. That describes typical prediction misses in the response variable's units. It is not the same thing as the `Std. Error` next to a coefficient. One describes the size of prediction residuals; the other describes uncertainty about an estimated slope or intercept.

Think of a goalkeeper model that predicts save percentage from drills completed. A p-value could be tiny because the sample is huge, even if R-squared is low and predictions are not very accurate. Conversely, a model can be informative but have uncertain coefficients if the sample is small. Read the p-value and R-squared together, not as substitutes for one another.

The professor's lecture also introduces diagnostics. A good basic linear fit requires an approximately linear relationship, **similar vertical spread** of residuals as predictions change, and reasonably Normal residuals for the related inference. Similar vertical spread is called homoscedasticity. A funnel shape suggests changing spread; a curved residual pattern suggests missing curvature. A Normal Q-Q plot checks whether residuals roughly follow a Normal distribution. The lecture's `check_regression()` example showed a linearity p-value around 0.475, equal-spread p around 0.0676, and Normality p around 0.0181: the last one flags a possible Normality issue to inspect visually. A small diagnostic p-value is a warning, not an instruction to automatically discard the model without looking.

**ON-SCREEN EQUATIONS (not spoken)**
- `H_0:\beta_1=0;\quad H_a:\beta_1\ne0`
- `t=b_1/SE(b_1)` (simple model slope; `df=n-2`)
- `\mathrm{RSE}=\sqrt{\mathrm{SSE}/(n-p-1)}` (`p` = number of slope coefficients)
- R output callouts: `Estimate` · `Std. Error` · `Pr(>|t|)` · `Multiple R-squared` · `Residual standard error` · `F-statistic`

**VISUAL DIRECTION (not spoken)**
- Construct an original R-summary-style panel from known source values, do not screenshot real RStudio without permission.
- Highlight each term, then pair it with its real-world interpretation.
- Show three residual plots: random band, curve, and funnel; and a QQ plot with a deviating tail.

---

# CHAPTER 05 — Professor's final-exam GPA example, worked slowly

**NARRATION**

Here is a very high-priority worked example because it appears in the professor's Exam 3 study guide. The fitted equation is: predicted college GPA equals 1.53399 plus 0.46841 times high-school GPA. Think of the formula as a machine. You feed in the high-school GPA and it produces a predicted college GPA.

What does the intercept mean? If a student's high-school GPA were zero, the fitted line would predict college GPA 1.53399. That is the mathematical interpretation; it may not represent a useful real student. What does the slope mean? Comparing two students whose high-school GPA differs by one point, the student with the higher high-school GPA is predicted to have a college GPA approximately 0.46841 points higher.

Now suppose a student's high-school GPA is 4.0. Multiply 0.46841 by four. You get 1.87364. Add 1.53399. The predicted college GPA is 3.40763. Now suppose that particular student actually earned a college GPA of 3.50. The residual is actual minus predicted: 3.50 minus 3.40763, which is positive 0.09237. This student finished about 0.092 college-GPA points **above** the model's prediction. You could be asked for the prediction, the residual, or simply whether that residual is positive or negative.

The same professor guide says R-squared is 0.1414. That means high-school GPA explains only about 14.14 percent of the observed variation in college GPA for this fitted example. The naïve model ignores high-school GPA and always guesses 3.271, the overall mean college GPA. The standard deviation around that naïve guess is approximately 0.4476. The fitted regression's typical prediction error, or RMSE, is about 0.4151. The fitted model helps, but only a little; that matches the relatively low R-squared.

A subtle source detail: another lecture slide shows the different GPA fit, 2.2996 plus 0.2916 times high-school GPA. Do not combine that slide's intercept or slope with the numbers in the Exam 3 R-work example. Fitted equations change when datasets or modeling choices change. On the exam, always use the output supplied in that particular question.

**ON-SCREEN EQUATIONS (not spoken)**
- Professor exam guide: `\widehat{\mathrm{CGPA}}=1.53399+0.46841(\mathrm{HSGPA})`
- `\mathrm{HSGPA}=4.0\Rightarrow\hat y=1.53399+0.46841(4)=3.40763`
- `y=3.50\Rightarrow e=y-\hat y=3.50-3.40763=+0.09237`
- `R^2=0.1414=14.14\%`; naïve guess `\bar y=3.271`
- Naïve SD `\approx0.4476`; fitted RMSE `\approx0.4151`
- Different lecture fit (do not mix): `\widehat{\mathrm{GPA}}=2.2996+0.2916(\mathrm{HSGPA})`

**VISUAL DIRECTION (not spoken)**
- Use equation-machine animation: input HSGPA 4.0 → 3.40763; actual 3.5 appears as a dot above predicted value, positive residual arrow.
- Animate comparison of mean-only error 0.4476 vs fitted RMSE 0.4151. Place warning banner: “Different slide, different fitted model.”

---

# CHAPTER 06 — Multiple linear regression: holding everything else constant

**NARRATION**

So far, we used just one predictor. But a goalkeeper's reaction time might depend on training hours, age, and sleep. With multiple linear regression we can use several predictors at once. The equation remains a sum: an intercept, plus a coefficient times predictor one, plus a coefficient times predictor two, and so on.

Here comes probably the most important sentence in the multiple-regression part of the final: **interpret each coefficient while holding the other included predictors constant.** Suppose a model predicts a player's sprint time using training hours and sleep hours. The coefficient for training hours describes the predicted difference between players who differ by one training hour **but have the same sleep amount**. If you forget that comparison, your interpretation is incomplete.

Your professor's lecture gives a college GPA equation using both high-school GPA and ACT score. The fitted equation is predicted college GPA equals 1.1128 plus 0.4155 times high-school GPA plus 0.0236 times ACT. Holding ACT fixed, a one-point increase in high-school GPA is associated with a 0.4155-point increase in predicted college GPA. Holding high-school GPA fixed, one additional ACT point is associated with a 0.0236-point increase in predicted college GPA.

Let's predict a particular student's outcome. If the high-school GPA is four and ACT is 28, plug in both values: 1.1128 plus 0.4155 times four plus 0.0236 times 28. The result is 3.4356. Both predictors are accounted for in the prediction, so the question is no longer about a simple one-to-one slope.

A fitted model may have a very small **overall F-test p-value**, meaning the model as a whole carries useful information, while a particular predictor has a larger individual p-value. The individual predictor test asks whether that variable adds information **on top of the others already in the model**. Because predictor variables can overlap or be correlated, the significance of a coefficient depends on which other variables are present.

R-squared will never drop simply because you add another predictor to ordinary least-squares regression with the same observations, even if the predictor adds almost nothing useful. **Adjusted R-squared** penalizes extra predictors. The lecture has an example with model R-squared around 24.38 percent but adjusted R-squared around 21.67 percent. So when comparing models of different complexity, don't cheer every tiny increase in raw R-squared. Also check adjusted R-squared, clarity, assumptions, and the question you are trying to answer.

**ON-SCREEN EQUATIONS (not spoken)**
- `\hat y=b_0+b_1x_1+b_2x_2+\cdots+b_px_p`
- Professor: `\widehat{\mathrm{GPA}}=1.1128+0.4155(\mathrm{HSGPA})+0.0236(\mathrm{ACT})`
- `\mathrm{HSGPA}=4,\;\mathrm{ACT}=28\Rightarrow\hat y=1.1128+1.6620+0.6608=3.4356`
- `R^2_{\mathrm{full}}\approx0.2438`, `R^2_{\mathrm{adjusted}}\approx0.2167` (lecture's more complex example)

**VISUAL DIRECTION (not spoken)**
- Three sliders for training, sleep, age; freeze two while changing one to demonstrate “holding constant.”
- Highlight separate coefficient rows and corresponding p-values in an R-summary illustration.

---

# CHAPTER 07 — Categorical predictors and how to build an equation from R

**NARRATION**

Now imagine one predictor isn't a number. Maybe a player trains on artificial turf or natural grass. A formula cannot multiply the word “grass” by a number, so regression turns categories into **indicator variables**, also called dummy variables. An indicator is zero or one: zero for the reference category and one for the category being compared.

For a categorical predictor with k distinct levels, R generally uses k minus one indicators. The missing level is the **reference category**. By default with standard factor treatment coding, it's usually the alphabetically first level, unless the factor levels were explicitly changed. When all indicator values are zero, you are describing that reference category.

Let's use an important numerical example from the supplied Final Review R file. It gives a fitted Airbnb price equation with an intercept of 139.63. Compared with the Bronx reference neighborhood, a Brooklyn listing receives an added 32.84 in predicted price, Manhattan adds 87.45, Queens adds 13.23, and Staten Island adds 7.88. Compared with the reference room type, an entire home, a private room subtracts 110.80, and a shared room subtracts 143.89. Each extra review subtracts 0.3057 and each extra availability unit adds 0.18, **holding the other predictors constant**.

How do we predict the price of an entire-home listing in the Bronx? Set every neighborhood indicator to zero and every alternative room-type indicator to zero. The equation becomes 139.63 minus 0.3057 times the number of reviews plus 0.18 times availability. How about an otherwise identical Manhattan entire-home listing? Turn the Manhattan indicator to one. Add 87.45. That is what your professor means by going from R output to an actual equation.

For a new soccer analogy, suppose a model predicts shot speed with one indicator for turf. If turf equals one for natural grass, its coefficient is the predicted difference between natural grass and the artificial-turf reference, holding all other predictors fixed. It is not “the average shot speed on grass” unless the model has no other terms and you correctly include the intercept.

Exam routine: read the reference level; write the equation with all coefficients; replace each category by the right zero-or-one values; multiply; add; and finally interpret the prediction in the units of y. Do not add two mutually exclusive category indicators for the same single observation.

**ON-SCREEN EQUATIONS (not spoken)**
- `D=\begin{cases}1&\text{category of interest}\\0&\text{reference}\end{cases}`
- `k\text{ levels}\Rightarrow k-1\text{ indicators}`
- Course R-review fitted price formula: `\widehat{\mathrm{price}}=139.63+32.84B+87.45M+13.23Q+7.88S-110.8P-143.89H-0.3057R+0.18A`
- Bronx entire home: `B=M=Q=S=P=H=0\Rightarrow\widehat{\mathrm{price}}=139.63-0.3057R+0.18A`
- Manhattan entire home: `M=1;\;B=Q=S=P=H=0\Rightarrow\widehat{\mathrm{price}}=227.08-0.3057R+0.18A`
- Legend: `B/M/Q/S` = neighborhood indicators; `P/H` = private/shared room; `R` = reviews; `A` = availability.

**VISUAL DIRECTION (not spoken)**
- Stack a categorical menu with Bronx reference greyed and Manhattan indicator toggled 0→1; animate price rising by 87.45.
- Do NOT imply the prices represent current Airbnb values: label “supplied R-review example / historical fitted model.”

---

# CHAPTER 08 — Interactions: when two predictors work together

**NARRATION**

An interaction means the effect of one predictor changes depending on another predictor. Imagine reaction-time training. Perhaps every additional drill improves performance a lot for beginners but only slightly for experienced goalkeepers. In that situation, one universal slope is misleading. We want separate slopes depending on experience level.

In R formulas, `x + group` includes additive main effects. Writing `x * group` includes the main effects **and their interaction**. Suppose group is one for experienced players and zero for beginners. The model is an intercept, plus the drill slope times training hours, plus a group adjustment, plus the interaction coefficient times training hours times group. For beginners, group equals zero: both group terms disappear. For experienced players, group equals one: the intercept shifts by the group coefficient and the training slope changes by the interaction coefficient.

Here's a made-up soccer model: predicted reaction time equals 0.50 minus 0.02 times training hours, plus 0.04 times the experienced-player indicator, plus 0.015 times training hours times that indicator. For beginners, the slope is negative 0.02 seconds per hour. For experienced players, the slope is negative 0.005 seconds per hour, because negative 0.02 plus 0.015 equals negative 0.005. Both improve with training, but at different rates.

Your supplied Final Review R file gives a real course-file salary equation: predicted salary equals 2841.525, plus 149.52 times education, plus 38.234 times experience, minus 6.175 times education times experience. For four units of education and two units of experience, it predicts 3466.673. If the actual salary is 3500, the residual is 33.327, positive because the observed salary exceeds the fitted value.

In an interaction model, you cannot say the education coefficient 149.52 is the same effect at every experience level. Its marginal slope is **149.52 minus 6.175 times experience**. That is the core interpretation: one predictor's effect depends on the other. In an interaction plot, parallel lines suggest little or no interaction; lines that separate, converge, or cross show how slopes can differ. Look for the interaction term's p-value to judge whether evidence supports a population-level interaction.

**ON-SCREEN EQUATIONS (not spoken)**
- With `D\in\{0,1\}`: `\hat y=b_0+b_1x+b_2D+b_3(xD)`
- `D=0:\hat y=b_0+b_1x`; `D=1:\hat y=(b_0+b_2)+(b_1+b_3)x`
- Soccer analogy (invented): `\widehat{RT}=0.50-0.02h+0.04D+0.015hD`
- `b_{h\mid D=0}=-0.02`; `b_{h\mid D=1}=-0.02+0.015=-0.005`
- Supplied R review: `\widehat{\mathrm{Salary}}=2841.525+149.52E+38.234X-6.175EX`
- `E=4,X=2:\hat y=3466.673`; `e=3500-3466.673=+33.327`

**VISUAL DIRECTION (not spoken)**
- Draw two training-response lines; animate slope differences and zero/one switch, no implied real measured soccer dataset.
- For salary equation, highlight 4×2 interaction product separately to teach substitution and residual.

---

# CHAPTER 09 — Logistic regression: from a formula to a probability

**NARRATION**

Linear regression predicts numerical values like time, age, price, and GPA. But imagine you want to predict whether a goalkeeper saves a penalty. “Save” and “no save” are categories. A regular straight line could predict negative 20 percent or 130 percent, which makes no sense for a probability. Logistic regression solves that problem.

Logistic regression begins with a linear expression called eta: an intercept plus coefficients times predictors. But that expression is not yet a probability. Eta describes **log odds**. To get a probability between zero and one, apply the logistic transformation: e to the eta, divided by one plus e to the eta. This makes the familiar S-shaped curve. For a single predictor, a positive coefficient means the predicted probability of the modeled category rises as x rises; a negative coefficient means it falls. In multiple logistic regression, that statement holds **with the other predictors fixed**.

For an invented, easy soccer example, suppose eta equals negative two plus 0.5 times the number of additional training sessions. With four sessions, eta equals zero. E to the zero equals one, and one divided by one plus one equals 0.5. Therefore, four sessions corresponds to a modeled 50 percent save probability. At six sessions, eta equals one, giving approximately 0.731, or 73.1 percent. This is purely an illustration, not a claim about real goalkeepers.

The R code for this kind of model uses `glm` with `family = binomial`. If the outcome has two factor levels, R typically models the probability of the **last factor level**. For the default alphabetical ordering that often means the alphabetically last category, but factor levels can be explicitly reordered. Always check which outcome the model calls a success. If the model gives the probability of a save as 0.73, the probability of no save is simply one minus 0.73, or 0.27.

The coefficients are in **log-odds**, not percentage points. If a coefficient is plus 0.5, do NOT say the probability increases by 50 percentage points per session. What you can say without further calculation is that the modeled probability moves upward as that predictor rises. If you need exact probability change, plug each case into the logistic function. You can also exponentiate a coefficient to obtain its odds multiplier for a one-unit predictor increase; that is a ratio of odds, not a simple difference in probabilities.

In the professor's salary-and-gender lectures, the class applies logistic regression to infer gender categories from employee characteristics. That is a **historical dataset example**, not proof of causal gender effects. We care about how to read the coefficients, identify the target factor level, and calculate a modeled probability. This same idea also appears in the supplied Final Review R code.

**ON-SCREEN EQUATIONS (not spoken)**
- `\eta=b_0+b_1x_1+\cdots+b_px_p`
- `p=P(Y=\mathrm{target}\mid x)=\frac{e^\eta}{1+e^\eta}=\frac1{1+e^{-\eta}}`
- `P(Y=\mathrm{other})=1-p`
- Invented soccer: `\eta=-2+0.5h`; at `h=4`, `\eta=0\Rightarrow p=0.5`; at `h=6`, `\eta=1\Rightarrow p\approx0.7311`
- `\mathrm{odds}=p/(1-p)`; one-unit odds ratio `\mathrm{OR}=e^{b_1}`
- R code visual: `glm(outcome ~ predictor, data = ..., family = binomial)`

**VISUAL DIRECTION (not spoken)**
- Contrast unbounded line with correctly bounded S-curve. Animate eta moving from -2 through 0 to +1 and probability from 0.119 to 0.5 to 0.731.
- Show probability of complementary category as the unfilled portion of a 100% bar.
- Mark target factor level explicitly; no opaque logistic equation readings from TTS.

---

# CHAPTER 10 — Confusion matrices, accuracy, and the naïve classifier

**NARRATION**

Once we have a predicted probability, how do we turn it into a predicted category? A common rule is: if the predicted probability of the target level is at least 0.5, predict that target; otherwise predict the other category. Other cutoffs exist, but 0.5 is the one used in the class examples.

A **confusion matrix** compares the actual category with the predicted category. Imagine a grid: actual save or miss along the rows, predicted save or miss along the columns. The diagonal cells count correct predictions, because predicted and actual match. The off-diagonal cells count mistakes. Add the correct diagonal counts and divide by the total number of observations. That gives **accuracy**. The misclassification rate is one minus accuracy, because every prediction is either correct or incorrect.

Let's use actual counts from the supplied Final Review R file. In its salary-and-gender logistic example, the model gets 51 plus 15, or 66, out of 93 classifications correct. Accuracy is 66 divided by 93, approximately 70.97 percent. Misclassification is 27 divided by 93, approximately 29.03 percent. The naïve classifier, which always guesses the most frequent category, gets 61 out of 93 right, or about 65.59 percent. So the fitted logistic model improves on the majority-class guess in that particular dataset.

Do not mix this with R-squared. In a binary logistic classification exercise, accuracy asks “how often was the predicted category correct?” R-squared in ordinary linear regression asks “how much observed numerical variation does the fitted model account for?” Different questions, different measurements.

Accuracy can be misleading when one class is rare. If 95 out of 100 penalties are misses and you always predict a miss, you get 95 percent accuracy while detecting zero actual saves. So look at the confusion matrix itself and which group is being missed. Your professor's study guide asks you to know **accuracy and misclassification rate**, plus how to identify the other category's probability. Make those two calculations automatic.

**ON-SCREEN EQUATIONS (not spoken)**
- `\mathrm{Accuracy}=\frac{TP+TN}{TP+TN+FP+FN}`
- `\mathrm{Misclassification}=1-\mathrm{Accuracy}=\frac{FP+FN}{N}`
- Course R review: `\frac{51+15}{93}=\frac{66}{93}\approx70.97\%`
- `\frac{27}{93}\approx29.03\%`; naïve baseline `\frac{61}{93}\approx65.59\%`
- Classify target if `p\ge0.5` (for the supplied cutoff)

**VISUAL DIRECTION (not spoken)**
- Reveal a color-coded 2×2 classification grid with prominent diagonal; count 66 diagonal successes and 27 failures.
- Side-by-side progress bars: naïve 65.59%, model 70.97%.
- Brief rare-class warning animation using 95 misses/5 saves; don't portray accuracy alone as comprehensive performance.

---

# CHAPTER 11 — One-way ANOVA: are the group averages different?

**NARRATION**

Now we leave prediction for a moment and ask whether different experimental treatments produce different numerical outcomes. Suppose a soccer coach randomly assigns goalkeepers to three training approaches: rebound board, close-range shots, and light-reactivity drills. After the program, each goalkeeper has a numerical score for reaction time. The **factor** is training method. Its **levels** are the three methods. The **response** is reaction time.

If there were only two independent groups, a two-mean test might be an option. But with three or more factor levels, performing lots of separate tests becomes messy. One-way ANOVA, or **analysis of variance**, asks whether all the population means can reasonably be treated as equal. H-zero says all group means are equal. H-a says at least one differs. Notice what it does not say: it does not claim that **every** pair differs.

The key idea is comparing two kinds of variation. First, how far apart are the **group means**? Call that variation between groups. Second, how much do individual observations vary **within their own groups**? If the group means are far apart while each group is tightly clustered, that is evidence that the factor matters. The F-statistic compares a mean-square between-group quantity, or MSG, with a mean-square within-group quantity, or MSE. A big ratio F gives a small upper-tail p-value and evidence against equal means.

Let's work through the professor's own concrete-strength example, because it makes this intuitive even if your final does not require the calculations. Three water-cement ratios are tested. Ratio A has measured strengths 48, 50, and 49, with mean 49. Ratio B has 41, 40, and 42, with mean 41. Ratio C has 32, 34, and 33, with mean 33. Each group changes by only about one unit around its mean, but the group means 49, 41, and 33 are far apart. The grand mean is 41.

The lecture computes between-group sum of squares, SSG, as 384, and mean square between groups, MSG, as 192. Within groups, the squared deviations add to six, so MSE is one. F equals 192 divided by one, or 192. That is enormous, with degrees of freedom two and six. The lecture's upper-tail p-value is about 0.00000364. At the usual five-percent significance level, reject equal means. There is overwhelming evidence that at least one water-cement ratio has a different mean strength. The ANOVA result alone does not tell us exactly which pair differs.

For the **final exam**, the professor's guide says one-way ANOVA arithmetic is **not required**; you will receive R output. You need to locate the factor row, F-statistic, and its `Pr(>F)` p-value, compare the p-value to alpha, and express the conclusion in context. The numerical example is for understanding the test's logic.

**ON-SCREEN EQUATIONS (not spoken)**
- `H_0:\mu_1=\mu_2=\cdots=\mu_k`; `H_a:\text{at least one mean differs}`
- `F=\frac{\mathrm{MSG}}{\mathrm{MSE}}` (large F → evidence against equal group means)
- Professor: `\bar y_A=49,\quad\bar y_B=41,\quad\bar y_C=33,\quad\bar y_{\cdot\cdot}=41`
- `\mathrm{SSG}=384`; `\mathrm{MSG}=192`; `\mathrm{SSE}=6`; `\mathrm{MSE}=1`
- `F=192,\quad(df_1,df_2)=(2,6),\quad p\approx3.64133\times10^{-6}`
- Exam emphasis banner: `\text{ANOVA: interpret R output; no hand arithmetic on the final}`

**VISUAL DIRECTION (not spoken)**
- Show soccer training method factor concept using a three-group dot plot, then transition to clearly marked *Professor's concrete-strength example*.
- Plot three vertical dot clusters at means 49/41/33; measure group spacing versus within-group variance.
- Highlight sample R ANOVA output with F and `Pr(>F)`; no fake computed p-values.

---

# CHAPTER 12 — Tukey comparisons and two-way ANOVA

**NARRATION**

Suppose the one-way ANOVA p-value was small and we rejected equal means. Which specific training methods differ? ANOVA by itself won't answer that. **Tukey's Honest Significant Difference**, often called Tukey HSD, compares pairs of groups while adjusting for the fact that many comparisons are being made.

In the Tukey output, look for `diff`, `lwr`, `upr`, and `p adj`. Diff is the signed difference between two group means, in the order shown in the comparison. Lower and upper values are the endpoints of a confidence interval for that difference. P adjusted is the multiplicity-adjusted p-value. If the adjusted p-value is below alpha, that pair is significantly different. Equivalently for the usual corresponding interval, if the confidence interval does not include zero, that pair is statistically distinguishable. The sign of the difference tells you which group has the higher mean, so pay attention to subtraction order.

Now add a second factor. What if we examine goalkeeper training method AND whether the players are beginners or experienced? These are two categorical predictors, so we use a **two-way ANOVA**, also called a factorial design. There are three different questions. Does training method affect the mean outcome? Does experience group affect the mean outcome? And does the effect of training method DEPEND on experience group?

That third question is the **interaction**. It's the same principle we learned with regression slopes. Maybe one program helps beginners a lot and experienced players only slightly. The lines on an interaction plot will no longer be parallel. Parallel lines suggest a stable difference between groups, while strongly diverging, converging, or crossing lines suggest interaction.

Your professor's Module 8 slides discuss factors such as gender and year in school, and the review mentions college GPA, birth order, and loans. Their point is the same: read the ANOVA output separately for the first factor, the second factor, and the interaction. One significant p-value does not automatically make the others significant. If the interaction is significant, be cautious about saying one factor has an identical effect at all levels of the other factor.

The course slides explicitly say detailed two-way ANOVA calculations are outside the scope. Expect to interpret **R output, p-values, interactions, interaction plots, and Tukey results**. When you see two factor names separated by a colon in R output, that colon usually denotes the interaction term. A term might be insignificant even while the whole model or one factor is significant. Work one row at a time.

**ON-SCREEN EQUATIONS (not spoken)**
- Tukey: `\mathrm{diff}=\bar y_A-\bar y_B`; pair significant if `p_{\mathrm{adj}}<\alpha` or CI excludes 0
- Two-way terms: `\mathrm{Response}\sim A+B+A:B` (equivalent to `A*B`)
- Three tests: Factor A, Factor B, Interaction A×B
- Interaction cues: parallel ≈ little interaction; crossing/nonparallel → possible interaction, assess p-value

**VISUAL DIRECTION (not spoken)**
- Animated Tukey forest-plot intervals, one containing zero and one excluding zero.
- Two sets of soccer training response lines, first parallel, then strongly nonparallel. Reveal interaction p-value decision separately from main effects.

---

# CHAPTER 13 — Statistical process control and the Western Electric rules

**NARRATION**

Our final major topic is not a one-time experiment. It is a process monitored over time. Suppose a goalkeeper academy measures average reaction time every training day. Small fluctuations are normal. Some days are slightly faster, others slightly slower. But we want to know whether the process has shifted in a way that ordinary random fluctuation cannot easily explain. This is called **statistical process control**.

A **control chart** plots results in time order. A center line shows the expected process mean. We also draw bands one, two, and three process standard deviations above and below the center. The outer three-sigma boundaries are called the upper and lower control limits. These limits describe process behavior, not necessarily the product's required specifications. A point inside three sigma is not automatically evidence of control, because a long run of smaller shifts can also be suspicious.

Your professor expects you to recognize the **four Western Electric rules** from a chart. Let's use a made-up soccer training process with center line 0.40 seconds and process standard deviation 0.02 seconds. One-sigma boundaries are 0.38 and 0.42. Two-sigma boundaries are 0.36 and 0.44. Three-sigma limits are 0.34 and 0.46. We are going to apply the rules to the observations IN TIME ORDER.

**Rule one**: any single point is beyond a three-sigma limit. For example, a 0.47-second reaction-time measurement is beyond the upper limit 0.46. One point is enough.

**Rule two**: in any three consecutive observations, at least two are beyond two sigma on the SAME side of the center. Suppose three consecutive daily values are 0.445, 0.415, and 0.451. The first and third are both beyond 0.44, even though the middle point isn't. That triggers rule two. Two extreme points on opposite sides do not count as this same-side pattern.

**Rule three**: in any five consecutive observations, at least four are beyond one sigma on the SAME side. Imagine five values of 0.425, 0.429, 0.416, 0.431, and 0.427. Four of those five exceed the upper one-sigma line at 0.42. That triggers rule three.

**Rule four**: eight consecutive observations all on the SAME side of the center line. They might be just barely above 0.40, and not one may be outside the three-sigma limits. The pattern is suspicious because staying on one side for so long is unusual when the process is stable. The same idea works below the center line.

The order of observations matters. These rules refer to consecutive windows in time, not just any two or four observations selected from the entire dataset. Strictly beyond means a point exactly on the zone boundary does not satisfy that particular “beyond” rule. And an out-of-control signal means evidence of a nonrandom change to investigate; it does not automatically prove every resulting product is defective.

How are the control limits created? The module estimates the process mean from all observations and estimates sigma from the average **moving range**. A moving range is the absolute difference between each observation and the previous one. The average moving range divided by 1.128 estimates the process standard deviation for the individual-observation chart used in class. Then you draw mean plus or minus three estimated standard deviations for the outer control limits, as well as the one- and two-sigma reference zones.

For the final, concentrate on inspecting a chart and naming the violated rule. When you look at a graph, ask in this order: Is any single observation beyond three sigma? Are two out of any three on the same side beyond two sigma? Are four out of any five on the same side beyond one sigma? Are eight in a row on the same side of the center? That sequence should become automatic.

**ON-SCREEN EQUATIONS (not spoken)**
- `\mathrm{CL}=\bar x`, `\mathrm{UCL}=\bar x+3\hat\sigma`, `\mathrm{LCL}=\bar x-3\hat\sigma`
- `\mathrm{MR}_i=|x_i-x_{i-1}|`, `\hat\sigma\approx\overline{\mathrm{MR}}/1.128`
- Soccer analogy: `\mathrm{CL}=0.40`, `\sigma=0.02`; zones `\pm1\sigma=0.38,0.42`; `\pm2\sigma=0.36,0.44`; `\pm3\sigma=0.34,0.46`
- WE1: `1\text{ point beyond }3\sigma`
- WE2: `2\text{ of }3\text{ beyond }2\sigma\text{ on same side}`
- WE3: `4\text{ of }5\text{ beyond }1\sigma\text{ on same side}`
- WE4: `8\text{ consecutive on same side of CL}`

**VISUAL DIRECTION (not spoken)**
- Animated chart with CL, ±1/±2/±3 sigma zone shading and labeled upper/lower bounds.
- Show 4 separate mini-sequences, including highlighted qualifying windows, a nonqualifying opposite-side example, and an eight-point run inside limits.
- Never present invented reaction-time data as measured research; label “teaching analogy.”

---

# CHAPTER 14 — Final-exam practice: identify the tool before touching a formula

**NARRATION**

We have covered a lot. Before you close this video, let's practice the most powerful exam habit: read the question and name the statistical method before you calculate anything.

A question asks you to predict a student's numerical college GPA from high-school GPA. That is simple linear regression. You should be ready to read intercept and slope, calculate y-hat, and subtract prediction from observation to get the residual. If it asks what percent of the variation is accounted for, read R-squared. If it asks whether the slope differs from zero, find its t-test p-value in the coefficient table.

Now the question predicts price using number of reviews, location, and room type. That is multiple linear regression. Translate the R coefficients into an equation. For a category, find the reference level and set indicators to zero or one. For the number-of-reviews slope, say “holding the other predictors fixed.” If an interaction appears, calculate the appropriate slope for the specified group instead of using one universal slope.

What if the response is whether a penalty was saved: yes or no? That is binary logistic regression. Find which factor level R is predicting, write eta from the coefficients, transform eta with the logistic function, and compare the resulting probability with 0.5 if asked to classify. If the question asks for the opposite category, subtract from one. If it asks for accuracy, read the diagonal of the confusion matrix and divide by the total.

What if the question compares average reaction time across three training groups? One-way ANOVA. You need to interpret the F statistic and its p-value, not perform all its sums of squares by hand on this final. If the question asks which two groups differ, turn to Tukey comparisons. If it adds a second factor and asks whether training behaves differently for beginners and experienced players, look at the two-way ANOVA interaction row and interaction plot.

And if you see a timeline with a center line and one-, two-, and three-standard-deviation zones, it's process control. Go through the four Western Electric rules carefully. Look for a single extreme point, a two-of-three pattern, a four-of-five pattern, or an eight-point same-side run.

One final reminder from your professor's R review: a small p-value answers a significance question; R-squared answers an explained-variation question; a residual answers a single-observation prediction-error question; and logistic accuracy answers a classification question. Do not give the answer to one of those questions when asked another.

The best way to revise now is to hide the explanation, look at a piece of R output or a control chart, and talk through what each line means. You don't have to sound like a statistician. You just have to identify the response, identify the predictors, select the correct interpretation, and explain your conclusion in ordinary language.

This has been your STAT 251 Exam 3 review. You now have a mental map for Module 7 and Module 8—and a system for working through the final, one question at a time.

**ON-SCREEN EQUATIONS (not spoken)**
- Regression numerical response: `\hat y=\beta_0+\sum_j\beta_jx_j`
- Residual: `e=y-\hat y`; explained variation: `R^2=1-\mathrm{SSE}/\mathrm{SST}`
- Logistic: `p=1/(1+e^{-\eta})`; complementary category: `1-p`
- Accuracy: `\frac{\text{correct diagonal counts}}{N}`
- One-way ANOVA: `F=\mathrm{MSG}/\mathrm{MSE}`; interpret output only
- Western Electric: `1/3\sigma`, `2\text{ of }3/2\sigma`, `4\text{ of }5/1\sigma`, `8\text{ same side}`

**VISUAL DIRECTION (not spoken)**
- Rapid full-screen exam decision tree with one representative prompt for each statistical method.
- Last panel: `Question wording → model → equation/output → interpretation` and a concise four-rule control-chart card.

---

## Silent production and validation notes

- **Do not narrate this section.** No fake lecture-screen reproductions: all visuals should be newly typeset and original. Do not use copyrighted team logos or third-party soccer footage.
- Keep the **professor's GPA fit** `1.53399 + 0.46841 HSGPA` distinct from the alternate lecture GPA fit `2.2996 + 0.2916 HSGPA` and the **multiple** lecture fit `1.1128 + 0.4155 HSGPA + 0.0236 ACT`.
- The salary equation and the Airbnb and logistic classification counts are explicitly sourced to the **supplied `Final Review.Rmd`**, which is titled `BAS 320 Final Exam Review` internally; do not label these as originating in the annotated STAT 251 lecture slides. They are supplementary worked review examples, not evidence that these exact numerical examples must appear on the final.
- **MATH CHECKS:** At mother 50: `7.3669 + .8837*50 = 51.5519`; age 40 = `42.7149`. GPA: `1.53399 + .46841*4 = 3.40763`, residual `+.09237`. Multiple GPA at HSGPA4/ACT28 = `3.4356`. Salary E4/X2 prediction = `3466.673`, residual `33.327`. Logistic soccer at h6: `1/(1+e^{-1}) ≈ .73106`. ANOVA `F=192`, df2,6 and p≈`3.64133e-6`. `66/93≈.70968`, `27/93≈.29032`, `61/93≈.65591`.
- **Timing:** Target 35–43 minutes, hard final limit **30:00–45:00** including chapter cards/outro; do NOT turn a 45-plus-minute recording into 44 minutes via artificial speeding up or removing essential instructional material. If naturally narrated runtime exceeds the cap, edit/rebalance only genuinely repetitive bridging after making a documented, authorized edit; preserve all professor examples and key procedures. If runtime falls short of 30 minutes, add natural pauses and labeled mini-checkpoint demonstrations that reinforce existing content—never insert unsupported statistics.
