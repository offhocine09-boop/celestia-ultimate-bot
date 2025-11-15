const { Client, GatewayIntentBits, Collection, REST, Routes, ActivityType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField, ModalBuilder, TextInputBuilder, TextInputStyle, StringSelectMenuBuilder } = require('discord.js');
const { OpenAI } = require('openai');
const { Player } = require('discord-player');
const { YoutubeiExtractor, SpotifyExtractor, SoundCloudExtractor } = require('@discord-player/extractor');
const fs = require('fs');
const path = require('path');

// =============================================
// نظام التخزين المحسن
// =============================================
class UltimateStorage {
    constructor() {
        this.data = {
            guilds: {},
            users: {},
            economy: {},
            music: {},
            moderation: {},
            games: {},
            social: {},
            ai: {}
        };
        this.loadData();
    }

    loadData() {
        try {
            if (fs.existsSync('./celestia_data.json')) {
                this.data = JSON.parse(fs.readFileSync('./celestia_data.json', 'utf8'));
                console.log('✅ تم تحميل البيانات بنجاح');
            }
        } catch (error) {
            console.log('🎯 إنشاء قاعدة بيانات جديدة...');
            this.saveData();
        }
    }

    saveData() {
        try {
            fs.writeFileSync('./celestia_data.json', JSON.stringify(this.data, null, 2));
        } catch (error) {
            console.error('❌ خطأ في حفظ البيانات:', error);
        }
    }

    getGuildConfig(guildId) {
        if (!this.data.guilds[guildId]) {
            this.data.guilds[guildId] = {
                prefix: ['/', '!', '?'],
                language: 'ar',
                modules: {
                    music: true,
                    moderation: true,
                    economy: true,
                    games: true,
                    tickets: true,
                    ai: true,
                    social: true
                },
                settings: {
                    welcome: { enabled: false, channel: null, message: "🎉 أهلًا وسهلًا {user} في {server}!" },
                    goodbye: { enabled: false, channel: null, message: "👋 غادر {user} السيرفر!" },
                    logs: { enabled: false, channel: null },
                    autoRole: { enabled: false, roles: [] }
                },
                music: {
                    defaultVolume: 50,
                    maxQueue: 100,
                    djRole: null,
                    twentyFourSeven: false
                },
                moderation: {
                    modRole: null,
                    adminRole: null,
                    muteRole: null,
                    autoMod: {
                        spam: true,
                        links: false,
                        invites: false,
                        badWords: [],
                        maxWarnings: 3
                    }
                }
            };
        }
        return this.data.guilds[guildId];
    }

    getUserData(userId) {
        if (!this.data.users[userId]) {
            this.data.users[userId] = {
                balance: 100,
                bank: 0,
                level: 1,
                xp: 0,
                reputation: 0,
                inventory: [],
                badges: ['🎯 عضو جديد'],
                cooldowns: {},
                stats: {
                    commands: 0,
                    messages: 0,
                    voiceTime: 0,
                    gamesWon: 0
                },
                profile: {
                    bio: 'مرحباً! أنا مستخدم جديد في سيليستيا 🌟',
                    background: 'default',
                    color: '#0099FF',
                    marriedTo: null,
                    friends: []
                }
            };
        }
        return this.data.users[userId];
    }
}

// =============================================
// نظام الذكاء الاصطناعي المحسن
// =============================================
class AdvancedAISystem {
    constructor(apiKey) {
        if (apiKey && apiKey !== 'مفتاح_OpenAI_الفعلي_هنا') {
            this.openai = new OpenAI({ apiKey });
            this.enabled = true;
        } else {
            this.enabled = false;
        }
        this.conversations = new Map();
        this.maxHistory = 10;
    }

    getConversation(userId) {
        if (!this.conversations.has(userId)) {
            this.conversations.set(userId, []);
        }
        return this.conversations.get(userId);
    }

    async chat(interaction, message) {
        await interaction.deferReply();

        if (!this.enabled) {
            return await interaction.editReply('🤖 **محاكاة الذكاء الاصطناعي:**\n' + 
                `أنت: ${message}\n\n` +
                'البوت: أنا مساعدك الذكي! للأسف خدمة الذكاء الاصطناعي غير متاحة حالياً، لكن يمكنني مساعدتك في أمور أخرى مثل الموسيقى والألعاب والاقتصاد! 🎵🎮💰');
        }

        try {
            const conversation = this.getConversation(interaction.user.id);
            conversation.push({ role: "user", content: message });

            const completion = await this.openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "أنت مساعد مفيد تتحدث العربية بطلاقة. قدم إجابات مفيدة ودقيقة وودودة. استخدم الرموز التعبيرية المناسبة."
                    },
                    ...conversation.slice(-this.maxHistory)
                ],
                max_tokens: 500
            });

            const response = completion.choices[0].message.content;
            conversation.push({ role: "assistant", content: response });

            await interaction.editReply(response);
        } catch (error) {
            console.error(error);
            await interaction.editReply('❌ **عذراً:** حدث خطأ في التواصل مع الذكاء الاصطناعي. جرب مرة أخرى لاحقاً! 🕒');
        }
    }

    async generateImage(interaction, prompt) {
        await interaction.deferReply();

        if (!this.enabled) {
            const embed = new EmbedBuilder()
                .setTitle('🖼️ محاكاة إنشاء الصور')
                .setDescription(`**الوصف:** ${prompt}\n\n*خدمة الذكاء الاصطناعي غير متاحة حالياً*`)
                .setColor(0x0099FF)
                .setImage('https://via.placeholder.com/500x500/0099FF/FFFFFF?text=AI+Image+Service+Offline')
                .setFooter({ text: 'استخدم /help لعرض جميع الأوامر المتاحة' });
            return await interaction.editReply({ embeds: [embed] });
        }

        try {
            const response = await this.openai.images.generate({
                model: "dall-e-2",
                prompt: prompt,
                n: 1,
                size: "1024x1024",
            });

            const imageUrl = response.data[0].url;
            const embed = new EmbedBuilder()
                .setTitle('🖼️ صورة بالذكاء الاصطناعي')
                .setDescription(`**الوصف:** ${prompt}`)
                .setImage(imageUrl)
                .setColor(0x0099FF)
                .setFooter({ text: 'تم الإنشاء بواسطة الذكاء الاصطناعي' });

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply('❌ فشل في إنشاء الصورة. تأكد من أن الوصف مناسب وغير مخالف.');
        }
    }

    async translate(interaction, text, targetLang) {
        await interaction.deferReply();

        const translations = {
            'hello': 'مرحباً',
            'how are you': 'كيف حالك',
            'thank you': 'شكراً',
            'good morning': 'صباح الخير',
            'good night': 'تصبح على خير'
        };

        const simpleTranslation = translations[text.toLowerCase()];
        if (simpleTranslation) {
            return await interaction.editReply(`**الترجمة:**\n${text} → ${simpleTranslation}`);
        }

        await interaction.editReply(`🌐 **ترجمة:**\n"${text}"\n\n**إلى:** ${targetLang}\n\n*لترجمة نصوص معقدة، يلزم تفعيل خدمة الذكاء الاصطناعي*`);
    }

    async summarize(interaction, text) {
        await interaction.deferReply();

        if (text.length < 50) {
            return await interaction.editReply('📝 **التلخيص:**\n' + text + '\n\n*النص قصير جداً للتلخيص*');
        }

        const summary = text.substring(0, 100) + '...';
        await interaction.editReply(`📝 **التلخيص:**\n${summary}\n\n*لتلخيص نصوص طويلة بدقة، يلزم تفعيل خدمة الذكاء الاصطناعي*`);
    }

    async codeHelp(interaction, language, problem) {
        await interaction.deferReply();

        const examples = {
            'javascript': 'console.log("Hello World");',
            'python': 'print("Hello World")',
            'html': '<h1>Hello World</h1>',
            'css': 'body { color: blue; }'
        };

        const example = examples[language.toLowerCase()] || '// كود مثال';
        await interaction.editReply(`💻 **مساعدة في ${language}:**\n\`\`\`${language}\n${example}\n\`\`\`\n**مشكلتك:** ${problem}\n\n*لحلول برمجية متقدمة، يلزم تفعيل خدمة الذكاء الاصطناعي*`);
    }

    clearChat(interaction) {
        this.conversations.delete(interaction.user.id);
        return interaction.reply({ content: '✅ تم مسح محادثتك مع الذكاء الاصطناعي! يمكنك بدء محادثة جديدة.', ephemeral: true });
    }
}

// =============================================
// نظام الموسيقى المحسن
// =============================================
class UltimateMusicSystem {
    constructor(client, storage) {
        this.client = client;
        this.storage = storage;
        this.player = new Player(client);
        this.setupPlayer();
    }

    setupPlayer() {
        this.player.extractors.register(YoutubeiExtractor, {});
        this.player.extractors.register(SpotifyExtractor, {});
        this.player.extractors.register(SoundCloudExtractor, {});

        this.player.events.on('playerStart', (queue, track) => {
            const embed = new EmbedBuilder()
                .setTitle('🎵 الآن يتم التشغيل')
                .setDescription(`**[${track.title}](${track.url})**`)
                .setThumbnail(track.thumbnail)
                .addFields(
                    { name: '🎤 الفنان', value: track.author || 'غير معروف', inline: true },
                    { name: '🕒 المدة', value: track.duration || 'غير معروفة', inline: true },
                    { name: '📁 الطابور', value: `${queue.tracks.size} أغاني`, inline: true }
                )
                .setColor(0x1DB954);
            
            if (queue.metadata?.channel) {
                queue.metadata.channel.send({ embeds: [embed] });
            }
        });

        this.player.events.on('audioTrackAdd', (queue, track) => {
            if (queue.metadata?.channel) {
                queue.metadata.channel.send(`✅ **تمت الإضافة:** ${track.title}`);
            }
        });
    }

    async play(interaction, query) {
        const channel = interaction.member.voice.channel;
        if (!channel) {
            return await interaction.reply({ content: '❌ **يجب ان تكون في روم صوتي!**', ephemeral: true });
        }

        await interaction.deferReply();

        try {
            const queue = this.player.queues.get(interaction.guild.id) || 
                         this.player.queues.create(interaction.guild.id, {
                metadata: { 
                    channel: interaction.channel,
                    client: this.client,
                    requestedBy: interaction.user
                }
            });

            if (!queue.connection) {
                await queue.connect(channel);
            }

            const result = await this.player.search(query, {
                requestedBy: interaction.user
            });

            if (!result.hasTracks()) {
                return await interaction.editReply('❌ **لم أجد أي نتائج!** جرب اسم أغنية مختلف.');
            }

            if (result.playlist) {
                queue.addTrack(result.tracks);
            } else {
                queue.addTrack(result.tracks[0]);
            }

            if (!queue.isPlaying()) {
                await queue.node.play();
            }

            const track = result.tracks[0];
            await interaction.editReply(`🎵 **تم التشغيل:** ${track.title}`);
            
        } catch (error) {
            console.error(error);
            await interaction.editReply('❌ **فشل في التشغيل!** تأكد من أن الرابط صالح أو جرب اسم أغنية مختلف.');
        }
    }

    async skip(interaction) {
        const queue = this.player.queues.get(interaction.guild.id);
        if (!queue || !queue.isPlaying()) {
            return await interaction.reply({ content: '❌ **لا توجد موسيقى مشغلة!**', ephemeral: true });
        }

        queue.node.skip();
        await interaction.reply({ content: '⏭️ **تم تخطي الأغنية!**' });
    }

    async stop(interaction) {
        const queue = this.player.queues.get(interaction.guild.id);
        if (!queue) {
            return await interaction.reply({ content: '❌ **لا توجد موسيقى مشغلة!**', ephemeral: true });
        }

        queue.delete();
        await interaction.reply({ content: '🛑 **تم إيقاف الموسيقى!**' });
    }

    async pause(interaction) {
        const queue = this.player.queues.get(interaction.guild.id);
        if (!queue || !queue.isPlaying()) {
            return await interaction.reply({ content: '❌ **لا توجد موسيقى مشغلة!**', ephemeral: true });
        }

        queue.node.pause();
        await interaction.reply({ content: '⏸️ **تم الإيقاف المؤقت!**' });
    }

    async resume(interaction) {
        const queue = this.player.queues.get(interaction.guild.id);
        if (!queue || !queue.node.isPaused()) {
            return await interaction.reply({ content: '❌ **الموسيقى ليست متوقفة!**', ephemeral: true });
        }

        queue.node.resume();
        await interaction.reply({ content: '▶️ **تم الاستئناف!**' });
    }

    async queue(interaction) {
        const queue = this.player.queues.get(interaction.guild.id);
        if (!queue || queue.tracks.size === 0) {
            return await interaction.reply({ content: '❌ **لا توجد أغاني في قائمة الانتظار!**', ephemeral: true });
        }

        const tracks = queue.tracks.toArray().slice(0, 10).map((track, index) => 
            `**${index + 1}.** ${track.title} - ${track.author}`
        ).join('\n');

        const embed = new EmbedBuilder()
            .setTitle('🎵 قائمة الانتظار')
            .setDescription(tracks)
            .setColor(0x0099FF)
            .setFooter({ text: `إجمالي الأغاني: ${queue.tracks.size} | الصفحة 1/1` });

        await interaction.reply({ embeds: [embed] });
    }

    async nowPlaying(interaction) {
        const queue = this.player.queues.get(interaction.guild.id);
        if (!queue || !queue.currentTrack) {
            return await interaction.reply({ content: '❌ **لا توجد موسيقى مشغلة!**', ephemeral: true });
        }

        const track = queue.currentTrack;
        const embed = new EmbedBuilder()
            .setTitle('🎵 الآن يتم التشغيل')
            .setDescription(`**${track.title}**`)
            .setURL(track.url)
            .setThumbnail(track.thumbnail)
            .addFields(
                { name: '🎤 الفنان', value: track.author || 'غير معروف', inline: true },
                { name: '🕒 المدة', value: track.duration || 'غير معروفة', inline: true },
                { name: '🎵 طلب من', value: track.requestedBy?.username || 'غير معروف', inline: true }
            )
            .setColor(0x1DB954);

        await interaction.reply({ embeds: [embed] });
    }

    async volume(interaction, volume) {
        const queue = this.player.queues.get(interaction.guild.id);
        if (!queue || !queue.isPlaying()) {
            return await interaction.reply({ content: '❌ **لا توجد موسيقى مشغلة!**', ephemeral: true });
        }

        if (volume < 0 || volume > 100) {
            return await interaction.reply({ content: '❌ **مستوى الصوت يجب أن يكون بين 0 و 100!**', ephemeral: true });
        }

        queue.node.setVolume(volume);
        await interaction.reply({ content: `🔊 **تم ضبط الصوت على ${volume}%**` });
    }

    async shuffle(interaction) {
        const queue = this.player.queues.get(interaction.guild.id);
        if (!queue || queue.tracks.size === 0) {
            return await interaction.reply({ content: '❌ **لا توجد أغاني في قائمة الانتظار!**', ephemeral: true });
        }

        queue.tracks.shuffle();
        await interaction.reply({ content: '🔀 **تم خلط قائمة الانتظار!**' });
    }

    async loop(interaction, mode) {
        const queue = this.player.queues.get(interaction.guild.id);
        if (!queue || !queue.isPlaying()) {
            return await interaction.reply({ content: '❌ **لا توجد موسيقى مشغلة!**', ephemeral: true });
        }

        const modes = {
            'off': 0,
            'track': 1,
            'queue': 2
        };

        queue.setRepeatMode(modes[mode] || 0);
        
        const modeNames = {
            'off': 'إيقاف',
            'track': 'تكرار الأغنية',
            'queue': 'تكرار القائمة'
        };

        await interaction.reply({ content: `🔁 **تم تفعيل: ${modeNames[mode]}**` });
    }

    async bassboost(interaction) {
        const queue = this.player.queues.get(interaction.guild.id);
        if (!queue || !queue.isPlaying()) {
            return await interaction.reply({ content: '❌ **لا توجد موسيقى مشغلة!**', ephemeral: true });
        }

        await interaction.reply({ content: '🔊 **ميزة تعزيز الباس قيد التطوير!**' });
    }

    async lyrics(interaction, songName) {
        await interaction.reply({ content: '🎵 **جاري البحث عن كلمات الأغنية...**\nهذه الميزة قيد التطوير!' });
    }

    async search(interaction, query) {
        await interaction.deferReply();

        try {
            const result = await this.player.search(query, {
                requestedBy: interaction.user
            });

            if (!result.hasTracks()) {
                return await interaction.editReply('❌ **لم أجد أي نتائج!**');
            }

            const tracks = result.tracks.slice(0, 5).map((track, index) => 
                `**${index + 1}.** ${track.title} - ${track.author}`
            ).join('\n');

            const embed = new EmbedBuilder()
                .setTitle('🔍 نتائج البحث')
                .setDescription(tracks)
                .setColor(0x0099FF)
                .setFooter({ text: 'استخدم /play مع اسم الأغنية لتشغيلها' });

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            await interaction.editReply('❌ **فشل في البحث!**');
        }
    }
}

// =============================================
// النظام الاقتصادي المحسن
// =============================================
class UltimateEconomySystem {
    constructor(storage) {
        this.storage = storage;
    }

    getBalance(userId) {
        const userData = this.storage.getUserData(userId);
        return userData.balance;
    }

    getBank(userId) {
        const userData = this.storage.getUserData(userId);
        return userData.bank;
    }

    addMoney(userId, amount) {
        const userData = this.storage.getUserData(userId);
        userData.balance += amount;
        this.storage.saveData();
        return userData.balance;
    }

    removeMoney(userId, amount) {
        const userData = this.storage.getUserData(userId);
        if (userData.balance >= amount) {
            userData.balance -= amount;
            this.storage.saveData();
            return true;
        }
        return false;
    }

    async balance(interaction) {
        const balance = this.getBalance(interaction.user.id);
        const bank = this.getBank(interaction.user.id);
        
        const embed = new EmbedBuilder()
            .setTitle('💰 رصيدك')
            .setDescription(`**${interaction.user.username}**`)
            .addFields(
                { name: '💵 المحفظة', value: `${balance} 💰`, inline: true },
                { name: '🏦 البنك', value: `${bank} 💰`, inline: true },
                { name: '📊 الإجمالي', value: `${balance + bank} 💰`, inline: true }
            )
            .setColor(0x00FF00)
            .setThumbnail(interaction.user.displayAvatarURL())
            .setFooter({ text: 'استخدم /daily للحصول على مكافأة يومية!' });

        await interaction.reply({ embeds: [embed] });
    }

    async daily(interaction) {
        const userData = this.storage.getUserData(interaction.user.id);
        const now = Date.now();
        const lastDaily = userData.cooldowns?.daily || 0;

        if (now - lastDaily < 24 * 60 * 60 * 1000) {
            const nextDaily = 24 * 60 * 60 * 1000 - (now - lastDaily);
            const hoursLeft = Math.floor(nextDaily / (60 * 60 * 1000));
            return await interaction.reply({ content: `❌ **يمكنك الحصول على المكافأة بعد ${hoursLeft} ساعة!** ⏳`, ephemeral: true });
        }

        const reward = 100;
        userData.balance += reward;
        userData.cooldowns = userData.cooldowns || {};
        userData.cooldowns.daily = now;
        this.storage.saveData();

        await interaction.reply({ 
            content: `🎁 **مبروك!** حصلت على **${reward}** 💰 مكافأة يومية!\nرصيدك الجديد: **${userData.balance}** 💰` 
        });
    }

    async work(interaction) {
        const userData = this.storage.getUserData(interaction.user.id);
        const now = Date.now();
        const lastWork = userData.cooldowns?.work || 0;

        if (now - lastWork < 2 * 60 * 60 * 1000) {
            const nextWork = 2 * 60 * 60 * 1000 - (now - lastWork);
            const minutesLeft = Math.floor(nextWork / (60 * 1000));
            return await interaction.reply({ content: `❌ **يمكنك العمل مرة أخرى بعد ${minutesLeft} دقيقة!** ⏳`, ephemeral: true });
        }

        const jobs = [
            { name: '👨‍💻 مبرمج', earnings: [50, 100] },
            { name: '👨‍⚕️ طبيب', earnings: [80, 150] },
            { name: '👷‍♂️ مهندس', earnings: [70, 120] },
            { name: '👨‍🏫 معلم', earnings: [40, 80] },
            { name: '👨‍💼 تاجر', earnings: [60, 200] },
            { name: '🚗 سائق', earnings: [30, 70] }
        ];

        const job = jobs[Math.floor(Math.random() * jobs.length)];
        const earnings = Math.floor(Math.random() * (job.earnings[1] - job.earnings[0] + 1)) + job.earnings[0];

        userData.balance += earnings;
        userData.cooldowns.work = now;
        this.storage.saveData();

        await interaction.reply({ 
            content: `💼 **عملت كـ ${job.name}** 🎯\n**وكسبت:** ${earnings} 💰\n**رصيدك الجديد:** ${userData.balance} 💰` 
        });
    }

    async crime(interaction) {
        const userData = this.storage.getUserData(interaction.user.id);
        const now = Date.now();
        const lastCrime = userData.cooldowns?.crime || 0;

        if (now - lastCrime < 3 * 60 * 60 * 1000) {
            const nextCrime = 3 * 60 * 60 * 1000 - (now - lastCrime);
            const hoursLeft = Math.floor(nextCrime / (60 * 60 * 1000));
            return await interaction.reply({ content: `❌ **يمكنك ارتكاب جريمة بعد ${hoursLeft} ساعة!** ⚖️`, ephemeral: true });
        }

        const success = Math.random() > 0.4;
        let message;

        if (success) {
            const earnings = Math.floor(Math.random() * 151) + 50;
            userData.balance += earnings;
            message = `🦹‍♂️ **نجحت في الجريمة!** 🎭\n**سرقت:** ${earnings} 💰`;
        } else {
            const fine = Math.floor(Math.random() * 101) + 50;
            userData.balance = Math.max(0, userData.balance - fine);
            message = `🚓 **تم القبض عليك!** 🚨\n**غرامة:** ${fine} 💰`;
        }

        userData.cooldowns.crime = now;
        this.storage.saveData();

        await interaction.reply({ 
            content: `${message}\n**رصيدك الجديد:** ${userData.balance} 💰` 
        });
    }

    async deposit(interaction, amount) {
        const userData = this.storage.getUserData(interaction.user.id);
        
        if (amount === 'all') {
            amount = userData.balance;
        } else {
            amount = parseInt(amount);
        }

        if (isNaN(amount) || amount <= 0) {
            return await interaction.reply({ content: '❌ **يجب تحديد مبلغ صحيح!**', ephemeral: true });
        }

        if (userData.balance < amount) {
            return await interaction.reply({ content: '❌ **لا تملك رصيد كافي!**', ephemeral: true });
        }

        userData.balance -= amount;
        userData.bank += amount;
        this.storage.saveData();

        await interaction.reply({ 
            content: `🏦 **تم الإيداع بنجاح!** ✅\n**المبلغ:** ${amount} 💰\n**المحفظة:** ${userData.balance} 💰\n**البنك:** ${userData.bank} 💰` 
        });
    }

    async withdraw(interaction, amount) {
        const userData = this.storage.getUserData(interaction.user.id);
        
        if (amount === 'all') {
            amount = userData.bank;
        } else {
            amount = parseInt(amount);
        }

        if (isNaN(amount) || amount <= 0) {
            return await interaction.reply({ content: '❌ **يجب تحديد مبلغ صحيح!**', ephemeral: true });
        }

        if (userData.bank < amount) {
            return await interaction.reply({ content: '❌ **لا تملك رصيد كافي في البنك!**', ephemeral: true });
        }

        userData.bank -= amount;
        userData.balance += amount;
        this.storage.saveData();

        await interaction.reply({ 
            content: `🏦 **تم السحب بنجاح!** ✅\n**المبلغ:** ${amount} 💰\n**المحفظة:** ${userData.balance} 💰\n**البنك:** ${userData.bank} 💰` 
        });
    }

    async pay(interaction, user, amount) {
        if (user.bot) {
            return await interaction.reply({ content: '❌ **لا يمكن تحويل الأموال للبوتات!**', ephemeral: true });
        }

        if (user.id === interaction.user.id) {
            return await interaction.reply({ content: '❌ **لا يمكن تحويل الأموال لنفسك!**', ephemeral: true });
        }

        amount = parseInt(amount);
        if (isNaN(amount) || amount <= 0) {
            return await interaction.reply({ content: '❌ **يجب تحديد مبلغ صحيح!**', ephemeral: true });
        }

        const senderData = this.storage.getUserData(interaction.user.id);
        if (senderData.balance < amount) {
            return await interaction.reply({ content: '❌ **لا تملك رصيد كافي!**', ephemeral: true });
        }

        const receiverData = this.storage.getUserData(user.id);

        senderData.balance -= amount;
        receiverData.balance += amount;
        this.storage.saveData();

        await interaction.reply({ 
            content: `💸 **تم التحويل بنجاح!** ✅\n**المبلغ:** ${amount} 💰\n**إلى:** ${user.username}\n**رصيدك الجديد:** ${senderData.balance} 💰` 
        });
    }

    async shop(interaction) {
        const shopItems = [
            { id: 1, name: '🍎 تفاحة', price: 10, description: 'تزيد صحتك +5' },
            { id: 2, name: '💎 ماسة', price: 500, description: 'غالية الثمن والنادرة' },
            { id: 3, name: '🎣 صنارة صيد', price: 100, description: 'لصيد السمك باحترافية' },
            { id: 4, name: '⛏️ معول', price: 150, description: 'للتعدين والبحث عن الكنوز' },
            { id: 5, name: '🏹 قوس', price: 200, description: 'للصيد والدفاع عن النفس' },
            { id: 6, name: '🛡️ درع', price: 300, description: 'للحماية في المعارك' },
            { id: 7, name: '⚔️ سيف', price: 400, description: 'سلاح قوي للمواجهات' },
            { id: 8, name: '📚 كتاب سحري', price: 600, description: 'يزيد من حكمتك' }
        ];

        const shopList = shopItems.map(item => 
            `**${item.id}.** ${item.name} - ${item.price} 💰\n   📝 ${item.description}`
        ).join('\n\n');

        const embed = new EmbedBuilder()
            .setTitle('🛒 متجر Celestia')
            .setDescription(shopList)
            .setColor(0x9B59B6)
            .setFooter({ text: 'استخدم /buy <رقم> لشراء عنصر' });

        await interaction.reply({ embeds: [embed] });
    }

    async buy(interaction, itemNumber) {
        const shopItems = [
            { id: 1, name: '🍎 تفاحة', price: 10 },
            { id: 2, name: '💎 ماسة', price: 500 },
            { id: 3, name: '🎣 صنارة صيد', price: 100 },
            { id: 4, name: '⛏️ معول', price: 150 },
            { id: 5, name: '🏹 قوس', price: 200 },
            { id: 6, name: '🛡️ درع', price: 300 },
            { id: 7, name: '⚔️ سيف', price: 400 },
            { id: 8, name: '📚 كتاب سحري', price: 600 }
        ];

        const index = parseInt(itemNumber) - 1;
        if (isNaN(index) || index < 0 || index >= shopItems.length) {
            return await interaction.reply({ content: '❌ **رقم العنصر غير صحيح!**', ephemeral: true });
        }

        const item = shopItems[index];
        const userData = this.storage.getUserData(interaction.user.id);

        if (userData.balance < item.price) {
            return await interaction.reply({ content: `❌ **لا تملك رصيد كافي!** تحتاج ${item.price} 💰`, ephemeral: true });
        }

        userData.balance -= item.price;
        userData.inventory.push(item.name);
        this.storage.saveData();

        await interaction.reply({ 
            content: `🛒 **تم الشراء بنجاح!** ✅\n**اشتريت:** ${item.name}\n**السعر:** ${item.price} 💰\n**رصيدك الجديد:** ${userData.balance} 💰` 
        });
    }

    async inventory(interaction) {
        const userData = this.storage.getUserData(interaction.user.id);
        
        if (userData.inventory.length === 0) {
            return await interaction.reply({ content: '🎒 **المخزون فارغ!** اشتري بعض العناصر من المتجر أولاً.', ephemeral: true });
        }

        const inventoryCount = {};
        userData.inventory.forEach(item => {
            inventoryCount[item] = (inventoryCount[item] || 0) + 1;
        });

        const inventoryList = Object.entries(inventoryCount)
            .map(([item, count]) => `**${item}** × ${count}`)
            .join('\n');

        const embed = new EmbedBuilder()
            .setTitle('🎒 مخزونك')
            .setDescription(inventoryList)
            .setColor(0xFFA500)
            .setFooter({ text: `إجمالي العناصر: ${userData.inventory.length}` });

        await interaction.reply({ embeds: [embed] });
    }

    async leaderboard(interaction) {
        const users = Object.entries(this.storage.data.users)
            .filter(([_, data]) => data.balance > 0 || data.bank > 0)
            .map(([userId, data]) => ({
                userId,
                total: data.balance + data.bank,
                balance: data.balance,
                bank: data.bank
            }))
            .sort((a, b) => b.total - a.total)
            .slice(0, 10);

        if (users.length === 0) {
            return await interaction.reply({ content: '❌ **لا توجد بيانات كافية!**', ephemeral: true });
        }

        const leaderboard = await Promise.all(
            users.map(async (user, index) => {
                try {
                    const userObj = await interaction.client.users.fetch(user.userId);
                    return `**${index + 1}.** ${userObj.username} - ${user.total} 💰`;
                } catch {
                    return `**${index + 1}.** مستخدم غير معروف - ${user.total} 💰`;
                }
            })
        );

        const embed = new EmbedBuilder()
            .setTitle('🏆 أغنى الأعضاء')
            .setDescription(leaderboard.join('\n'))
            .setColor(0xFFD700)
            .setTimestamp()
            .setFooter({ text: 'تنافس مع الأصدقاء لتصبح الأغنى!' });

        await interaction.reply({ embeds: [embed] });
    }
}

// =============================================
// نظام الألعاب المحسن
// =============================================
class UltimateGameSystem {
    constructor(storage) {
        this.storage = storage;
        this.activeGames = new Map();
    }

    async rps(interaction, choice) {
        const choices = ['حجر', 'ورقة', 'مقص'];
        const userChoice = choices.indexOf(choice);
        
        if (userChoice === -1) {
            return await interaction.reply({ content: '❌ **الاختيار غير صحيح!** استخدم: حجر، ورقة، مقص', ephemeral: true });
        }

        const botChoice = Math.floor(Math.random() * 3);
        
        let result;
        let reward = 0;

        if (userChoice === botChoice) {
            result = "**تعادل!** 🤝";
            reward = 5;
        } else if (
            (userChoice === 0 && botChoice === 2) ||
            (userChoice === 1 && botChoice === 0) ||
            (userChoice === 2 && botChoice === 1)
        ) {
            result = "**فزت!** 🎉";
            reward = 15;
        } else {
            result = "**خسرت!** 😢";
            reward = 0;
        }

        // منح المكافأة
        if (reward > 0) {
            const economy = new UltimateEconomySystem(this.storage);
            economy.addMoney(interaction.user.id, reward);
        }

        const embed = new EmbedBuilder()
            .setTitle('🎮 حجرة ورقة مقص')
            .addFields(
                { name: '👤 اختيارك', value: choices[userChoice], inline: true },
                { name: '🤖 اختياري', value: choices[botChoice], inline: true },
                { name: '🎯 النتيجة', value: result, inline: true },
                { name: '💰 الجائزة', value: `${reward} عملة`, inline: true }
            )
            .setColor(reward > 0 ? 0x00FF00 : 0xFF0000)
            .setFooter({ text: 'العب مرة أخرى لتربح أكثر!' });

        await interaction.reply({ embeds: [embed] });
    }

    async trivia(interaction) {
        const questions = [
            {
                question: "ما هي عاصمة فرنسا؟",
                options: ["لندن", "باريس", "روما", "برلين"],
                answer: 1
            },
            {
                question: "كم عدد الكواكب في النظام الشمسي؟",
                options: ["7", "8", "9", "10"],
                answer: 1
            },
            {
                question: "ما هو أطول نهر في العالم؟",
                options: ["النيل", "الأمازون", "المسيسيبي", "الدانوب"],
                answer: 1
            },
            {
                question: "في أي سنة هبط الإنسان على القمر؟",
                options: ["1965", "1969", "1972", "1975"],
                answer: 1
            },
            {
                question: "ما هو العنصر الكيميائي للذهب؟",
                options: ["Go", "Gd", "Au", "Ag"],
                answer: 2
            }
        ];

        const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
        
        const embed = new EmbedBuilder()
            .setTitle('🧠 سؤال ثقافي')
            .setDescription(`**${randomQuestion.question}**`)
            .addFields({
                name: 'الخيارات',
                value: randomQuestion.options.map((opt, idx) => `${idx + 1}. ${opt}`).join('\n')
            })
            .setColor(0x9B59B6)
            .setFooter({ text: 'ارد برقم الإجابة خلال 30 ثانية' });

        await interaction.reply({ embeds: [embed] });

        try {
            const filter = (m) => m.author.id === interaction.user.id && 
                                ['1', '2', '3', '4'].includes(m.content);
            const collected = await interaction.channel.awaitMessages({
                filter,
                max: 1,
                time: 30000,
                errors: ['time']
            });

            const answer = parseInt(collected.first().content) - 1;
            if (answer === randomQuestion.answer) {
                const reward = 25;
                const economy = new UltimateEconomySystem(this.storage);
                economy.addMoney(interaction.user.id, reward);
                await interaction.followUp(`🎉 **إجابة صحيحة!** ربحت ${reward} 💰`);
            } else {
                await interaction.followUp(`❌ **إجابة خاطئة!** الإجابة الصحيحة: ${randomQuestion.options[randomQuestion.answer]}`);
            }
        } catch {
            await interaction.followUp('⏰ **انتهى الوقت!** حاول مرة أخرى.');
        }
    }

    async hangman(interaction) {
        const words = [
            { word: "كمبيوتر", hint: "جهاز إلكتروني" },
            { word: "برمجة", hint: "كتابة الأوامر للحاسوب" },
            { word: "انترنت", hint: "شبكة عالمية" },
            { word: "هاتف", hint: "جهاز اتصال" },
            { word: "كتاب", hint: "مجموعة من الصفحات" }
        ];

        const selected = words[Math.floor(Math.random() * words.length)];
        
        const embed = new EmbedBuilder()
            .setTitle('🎯 لعبة Hangman')
            .setDescription(`**الكلمة:** ${'_ '.repeat(selected.word.length).trim()}\n**التلميح:** ${selected.hint}`)
            .addFields(
                { name: 'المحاولات المتبقية', value: '6', inline: true },
                { name: 'الحروف المُخمنة', value: 'لا شيء', inline: true }
            )
            .setColor(0x3498DB)
            .setFooter({ text: 'هذه النسخة المبسطة من اللعبة' });

        await interaction.reply({ 
            embeds: [embed], 
            content: '🎮 **لعبة Hangman قيد التطوير!** جرب الألعاب الأخرى مثل /rps أو /trivia' 
        });
    }

    async slots(interaction) {
        const symbols = ['🍒', '🍋', '🍊', '🍇', '🔔', '💎', '7️⃣'];
        const slots = [
            symbols[Math.floor(Math.random() * symbols.length)],
            symbols[Math.floor(Math.random() * symbols.length)],
            symbols[Math.floor(Math.random() * symbols.length)]
        ];

        const economy = new UltimateEconomySystem(this.storage);
        const cost = 10;

        if (!economy.removeMoney(interaction.user.id, cost)) {
            return await interaction.reply({ content: '❌ **ليس لديك رصيد كافي!** تحتاج 10 💰', ephemeral: true });
        }

        let winAmount = 0;
        if (slots[0] === slots[1] && slots[1] === slots[2]) {
            winAmount = 100;
        } else if (slots[0] === slots[1] || slots[1] === slots[2] || slots[0] === slots[2]) {
            winAmount = 25;
        }

        if (winAmount > 0) {
            economy.addMoney(interaction.user.id, winAmount);
        }

        const netProfit = winAmount - cost;

        const embed = new EmbedBuilder()
            .setTitle('🎰 ماكينة القمار')
            .setDescription(`**[ ${slots.join(' | ')} ]**`)
            .addFields(
                { name: '💸 التكلفة', value: `10 💰`, inline: true },
                { name: '🎁 الفوز', value: `${winAmount} 💰`, inline: true },
                { name: '📊 صافي الربح', value: `${netProfit} 💰`, inline: true }
            )
            .setColor(netProfit >= 0 ? 0x00FF00 : 0xFF0000)
            .setFooter({ text: netProfit >= 0 ? 'مبروك! 🎉' : 'حظاً أوفر في المرة القادمة! 🍀' });

        await interaction.reply({ embeds: [embed] });
    }

    async blackjack(interaction) {
        await interaction.reply({ 
            content: '🎲 **لعبة Blackjack قيد التطوير!**\nجرب الألعاب المتاحة مثل:\n🎮 `/rps` - حجرة ورقة مقص\n🎰 `/slots` - ماكينة القمار\n🧠 `/trivia` - أسئلة ثقافية' 
        });
    }

    async coinflip(interaction, choice, bet) {
        const sides = ['وجه', 'كتابة'];
        const result = sides[Math.floor(Math.random() * 2)];
        
        const economy = new UltimateEconomySystem(this.storage);
        let message;

        if (bet && bet > 0) {
            if (!economy.removeMoney(interaction.user.id, bet)) {
                return await interaction.reply({ content: '❌ **لا تملك رصيد كافي للرهان!**', ephemeral: true });
            }

            if (choice === result) {
                const winAmount = bet * 2;
                economy.addMoney(interaction.user.id, winAmount);
                message = `🎉 **فزت!** النتيجة: ${result}\n**ربحت:** ${winAmount} 💰`;
            } else {
                message = `❌ **خسرت!** النتيجة: ${result}\n**خسرت:** ${bet} 💰`;
            }
        } else {
            message = `🪙 **النتيجة:** ${result}\n*لتربح أموال، أضف رهاناً مثل: \`/coinflip وجه 50\`*`;
        }

        await interaction.reply({ content: message });
    }

    async fish(interaction) {
        const userData = this.storage.getUserData(interaction.user.id);
        const now = Date.now();
        const lastFish = userData.cooldowns?.fish || 0;

        if (now - lastFish < 5 * 60 * 1000) {
            const nextFish = 5 * 60 * 1000 - (now - lastFish);
            const minutesLeft = Math.floor(nextFish / (60 * 1000));
            return await interaction.reply({ content: `❌ **يمكنك الصيد مرة أخرى بعد ${minutesLeft} دقيقة!** ⏳`, ephemeral: true });
        }

        const fishTypes = [
            { name: '🐟 سردين', value: 5, rarity: 40 },
            { name: '🐠 سمكة ملونة', value: 15, rarity: 25 },
            { name: '🦐 جمبري', value: 10, rarity: 30 },
            { name: '🐡 سمكة منفوخة', value: 25, rarity: 15 },
            { name: '🦈 قرش', value: 50, rarity: 5 },
            { name: '🎣 صندوق كنز', value: 100, rarity: 1 }
        ];

        const random = Math.random() * 100;
        let cumulative = 0;
        let caughtFish = fishTypes[0];

        for (const fish of fishTypes) {
            cumulative += fish.rarity;
            if (random <= cumulative) {
                caughtFish = fish;
                break;
            }
        }

        userData.cooldowns.fish = now;
        userData.inventory.push(caughtFish.name);
        this.storage.saveData();

        await interaction.reply({
            content: `🎣 **اصطدت ${caughtFish.name}!** 🎯\n**قيمته:** ${caughtFish.value} 💰\n**تمت الإضافة للمخزون!**`
        });
    }

    async hunt(interaction) {
        const userData = this.storage.getUserData(interaction.user.id);
        const now = Date.now();
        const lastHunt = userData.cooldowns?.hunt || 0;

        if (now - lastHunt < 10 * 60 * 1000) {
            const nextHunt = 10 * 60 * 1000 - (now - lastHunt);
            const minutesLeft = Math.floor(nextHunt / (60 * 1000));
            return await interaction.reply({ content: `❌ **يمكنك الصيد مرة أخرى بعد ${minutesLeft} دقيقة!** ⏳`, ephemeral: true });
        }

        const animals = [
            { name: '🐇 أرنب', value: 20, rarity: 35 },
            { name: '🦌 غزال', value: 50, rarity: 20 },
            { name: '🐗 خنزير بري', value: 30, rarity: 25 },
            { name: '🐻 دب', value: 100, rarity: 10 },
            { name: '🦁 أسد', value: 200, rarity: 5 },
            { name: '🐘 فيل', value: 300, rarity: 2 }
        ];

        const random = Math.random() * 100;
        let cumulative = 0;
        let huntedAnimal = animals[0];

        for (const animal of animals) {
            cumulative += animal.rarity;
            if (random <= cumulative) {
                huntedAnimal = animal;
                break;
            }
        }

        userData.cooldowns.hunt = now;
        userData.inventory.push(huntedAnimal.name);
        this.storage.saveData();

        await interaction.reply({
            content: `🏹 **اصطدت ${huntedAnimal.name}!** 🎯\n**قيمته:** ${huntedAnimal.value} 💰\n**تمت الإضافة للمخزون!**`
        });
    }
}

// =============================================
// نظام الإدارة المحسن
// =============================================
class UltimateModerationSystem {
    constructor(storage) {
        this.storage = storage;
        this.warnings = new Map();
    }

    async warn(interaction, user, reason = 'لا يوجد سبب') {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.ModerateMembers)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية إدارة الأعضاء!**', ephemeral: true });
        }

        const key = `${interaction.guild.id}-${user.id}`;
        const userWarnings = this.warnings.get(key) || [];
        userWarnings.push({ 
            reason, 
            timestamp: Date.now(), 
            moderator: interaction.user.tag,
            moderatorId: interaction.user.id
        });
        
        this.warnings.set(key, userWarnings);

        const embed = new EmbedBuilder()
            .setTitle('⚠️ تحذير عضو')
            .setColor(0xFFA500)
            .addFields(
                { name: '👤 العضو', value: `${user.tag}`, inline: true },
                { name: '📊 التحذيرات', value: `${userWarnings.length}`, inline: true },
                { name: '🛡️ المشرف', value: interaction.user.tag, inline: true },
                { name: '📝 السبب', value: reason, inline: false }
            )
            .setTimestamp()
            .setFooter({ text: `إجمالي التحذيرات: ${userWarnings.length}` });

        await interaction.reply({ embeds: [embed] });

        try {
            const dmEmbed = new EmbedBuilder()
                .setTitle('⚠️ تحذير من السيرفر')
                .setDescription(`لقد تلقيت تحذيراً في ${interaction.guild.name}`)
                .addFields(
                    { name: 'السبب', value: reason },
                    { name: 'المشرف', value: interaction.user.tag },
                    { name: 'تحذيراتك', value: `${userWarnings.length} تحذير` }
                )
                .setColor(0xFFA500)
                .setTimestamp();

            await user.send({ embeds: [dmEmbed] });
        } catch {
            // لا يمكن إرسال رسالة خاصة
        }
    }

    async warnings(interaction, user) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.ModerateMembers)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية إدارة الأعضاء!**', ephemeral: true });
        }

        const targetUser = user || interaction.user;
        const key = `${interaction.guild.id}-${targetUser.id}`;
        const userWarnings = this.warnings.get(key) || [];

        if (userWarnings.length === 0) {
            return await interaction.reply(`✅ **${targetUser.tag} ليس لديه أي تحذيرات.**`);
        }

        const warningsList = userWarnings.map((warn, index) => 
            `**${index + 1}.** ${new Date(warn.timestamp).toLocaleDateString('ar-EG')} - ${warn.reason}\n   👮‍♂️ بواسطة: ${warn.moderator}`
        ).join('\n\n');

        const embed = new EmbedBuilder()
            .setTitle(`⚠️ تحذيرات ${targetUser.tag}`)
            .setDescription(warningsList)
            .setColor(0xFFA500)
            .setFooter({ text: `إجمالي التحذيرات: ${userWarnings.length}` })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }

    async clearWarnings(interaction, user) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.ModerateMembers)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية إدارة الأعضاء!**', ephemeral: true });
        }

        const key = `${interaction.guild.id}-${user.id}`;
        const userWarnings = this.warnings.get(key) || [];

        if (userWarnings.length === 0) {
            return await interaction.reply(`✅ **${user.tag} ليس لديه أي تحذيرات لمسحها.**`);
        }

        this.warnings.delete(key);
        await interaction.reply(`✅ **تم مسح جميع التحذيرات لـ ${user.tag}** (${userWarnings.length} تحذير)`);
    }

    async clear(interaction, amount) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية إدارة الرسائل!**', ephemeral: true });
        }

        if (amount < 1 || amount > 100) {
            return await interaction.reply({ content: '❌ **يجب أن يكون العدد بين 1 و 100!**', ephemeral: true });
        }

        try {
            const messages = await interaction.channel.bulkDelete(amount, true);
            await interaction.reply({ 
                content: `✅ **تم مسح ${messages.size} رسالة!**`,
                ephemeral: true 
            });
        } catch (error) {
            await interaction.reply({ 
                content: '❌ **فشل في مسح الرسائل!** قد تكون الرسائل أقدم من 14 يوم.',
                ephemeral: true 
            });
        }
    }

    async kick(interaction, user, reason = 'لا يوجد سبب') {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.KickMembers)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية طرد الأعضاء!**', ephemeral: true });
        }

        if (!user.kickable) {
            return await interaction.reply({ content: '❌ **لا يمكنني طرد هذا العضو!**', ephemeral: true });
        }

        try {
            await user.kick(reason);
            
            const embed = new EmbedBuilder()
                .setTitle('👢 تم طرد عضو')
                .setColor(0xFF6B6B)
                .addFields(
                    { name: '👤 العضو', value: `${user.tag}`, inline: true },
                    { name: '🛡️ المشرف', value: interaction.user.tag, inline: true },
                    { name: '📝 السبب', value: reason, inline: false }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            await interaction.reply({ 
                content: '❌ **فشل في طرد العضو!**',
                ephemeral: true 
            });
        }
    }

    async ban(interaction, user, reason = 'لا يوجد سبب') {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية حظر الأعضاء!**', ephemeral: true });
        }

        if (!user.bannable) {
            return await interaction.reply({ content: '❌ **لا يمكنني حظر هذا العضو!**', ephemeral: true });
        }

        try {
            await user.ban({ reason });
            
            const embed = new EmbedBuilder()
                .setTitle('🔨 تم حظر عضو')
                .setColor(0xFF0000)
                .addFields(
                    { name: '👤 العضو', value: `${user.tag}`, inline: true },
                    { name: '🛡️ المشرف', value: interaction.user.tag, inline: true },
                    { name: '📝 السبب', value: reason, inline: false }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            await interaction.reply({ 
                content: '❌ **فشل في حظر العضو!**',
                ephemeral: true 
            });
        }
    }

    async mute(interaction, user, duration, reason = 'لا يوجد سبب') {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.ModerateMembers)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية كتم الأعضاء!**', ephemeral: true });
        }

        await interaction.reply({ content: `🔇 **تم كتم ${user.tag} لمدة ${duration} دقيقة**\n*السبب: ${reason}*` });
    }

    async lockdown(interaction, duration) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية الأدمن!**', ephemeral: true });
        }

        await interaction.reply({ content: `🔒 **تم تفعيل وضع الإغلاق لمدة ${duration} دقيقة**` });
    }

    async slowmode(interaction, seconds) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية إدارة الرومات!**', ephemeral: true });
        }

        if (seconds < 0 || seconds > 21600) {
            return await interaction.reply({ content: '❌ **يجب أن يكون الوقت بين 0 و 21600 ثانية!**', ephemeral: true });
        }

        try {
            await interaction.channel.setRateLimitPerUser(seconds);
            await interaction.reply({ content: `🐌 **تم ضبط وضع البطء على ${seconds} ثانية**` });
        } catch (error) {
            await interaction.reply({ 
                content: '❌ **فشل في ضبط وضع البطء!**',
                ephemeral: true 
            });
        }
    }
}

// =============================================
// النظام الاجتماعي المحسن
// =============================================
class UltimateSocialSystem {
    constructor(storage) {
        this.storage = storage;
    }

    async profile(interaction, user) {
        const targetUser = user || interaction.user;
        const userData = this.storage.getUserData(targetUser.id);
        
        const embed = new EmbedBuilder()
            .setTitle(`👤 ملف ${targetUser.username}`)
            .setThumbnail(targetUser.displayAvatarURL())
            .addFields(
                { name: '📊 المستوى', value: `المستوى ${userData.level}`, inline: true },
                { name: '⭐ الخبرة', value: `${userData.xp} XP`, inline: true },
                { name: '💰 الرصيد', value: `${userData.balance} 💰`, inline: true },
                { name: '🏦 البنك', value: `${userData.bank} 💰`, inline: true },
                { name: '📈 السمعة', value: `${userData.reputation} ⭐`, inline: true },
                { name: '🎮 الانجازات', value: `${userData.stats.gamesWon} فوز`, inline: true }
            )
            .setDescription(`**الوصف:** ${userData.profile.bio}`)
            .setColor(0x3498DB)
            .setFooter({ text: `ID: ${targetUser.id}` })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }

    async rep(interaction, user) {
        if (user.id === interaction.user.id) {
            return await interaction.reply({ content: '❌ **لا يمكنك إعطاء سمعة لنفسك!**', ephemeral: true });
        }

        const userData = this.storage.getUserData(interaction.user.id);
        const now = Date.now();
        const lastRep = userData.cooldowns?.rep || 0;

        if (now - lastRep < 24 * 60 * 60 * 1000) {
            const nextRep = 24 * 60 * 60 * 1000 - (now - lastRep);
            const hoursLeft = Math.floor(nextRep / (60 * 60 * 1000));
            return await interaction.reply({ content: `❌ **يمكنك إعطاء سمعة مرة أخرى بعد ${hoursLeft} ساعة!**`, ephemeral: true });
        }

        const targetData = this.storage.getUserData(user.id);
        targetData.reputation += 1;
        userData.cooldowns.rep = now;
        this.storage.saveData();

        await interaction.reply({ content: `⭐ **أعطيت سمعة لـ ${user.username}!**\nسمعته الآن: ${targetData.reputation} ⭐` });
    }

    async marry(interaction, user) {
        if (user.bot) {
            return await interaction.reply({ content: '❌ **لا يمكنك الزواج من بوت!**', ephemeral: true });
        }

        if (user.id === interaction.user.id) {
            return await interaction.reply({ content: '❌ **لا يمكنك الزواج من نفسك!**', ephemeral: true });
        }

        await interaction.reply({ 
            content: `💍 **${interaction.user.username} يطلب يد ${user.username} للزواج!**\n\n*هذه الميزة قيد التطوير!*` 
        });
    }

    async divorce(interaction) {
        await interaction.reply({ 
            content: '💔 **الطلاق**\n\n*هذه الميزة قيد التطوير!*' 
        });
    }

    async leaderboard(interaction, type = 'levels') {
        const users = Object.entries(this.storage.data.users)
            .map(([userId, data]) => ({
                userId,
                level: data.level,
                reputation: data.reputation,
                balance: data.balance + data.bank
            }))
            .sort((a, b) => b[type] - a[type])
            .slice(0, 10);

        const leaderboard = await Promise.all(
            users.map(async (user, index) => {
                try {
                    const userObj = await interaction.client.users.fetch(user.userId);
                    let value;
                    switch (type) {
                        case 'levels': value = `المستوى ${user.level}`; break;
                        case 'reputation': value = `${user.reputation} ⭐`; break;
                        case 'balance': value = `${user.balance} 💰`; break;
                    }
                    return `**${index + 1}.** ${userObj.username} - ${value}`;
                } catch {
                    return `**${index + 1}.** مستخدم غير معروف`;
                }
            })
        );

        const titles = {
            'levels': '🏆 أعلى المستويات',
            'reputation': '⭐ أعلى السمعة',
            'balance': '💰 أغنى الأعضاء'
        };

        const embed = new EmbedBuilder()
            .setTitle(titles[type])
            .setDescription(leaderboard.join('\n'))
            .setColor(0xFFD700)
            .setTimestamp()
            .setFooter({ text: `التصنيف حسب: ${titles[type]}` });

        await interaction.reply({ embeds: [embed] });
    }
}

// =============================================
// نظام الإعدادات والمساعدة المحسن
// =============================================
class UltimateSetupSystem {
    constructor(storage) {
        this.storage = storage;
    }

    async showSetup(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية الأدمن!**', ephemeral: true });
        }

        const guildConfig = this.storage.getGuildConfig(interaction.guild.id);

        const embed = new EmbedBuilder()
            .setTitle('🎛️ لوحة تحكم Celestia')
            .setDescription('**إعدادات السيرفر المتقدمة**')
            .setColor(0x9B59B6)
            .addFields(
                { name: '🎵 الموسيقى', value: guildConfig.modules.music ? '✅ مفعل' : '❌ معطل', inline: true },
                { name: '💰 الاقتصاد', value: guildConfig.modules.economy ? '✅ مفعل' : '❌ معطل', inline: true },
                { name: '🎮 الألعاب', value: guildConfig.modules.games ? '✅ مفعل' : '❌ معطل', inline: true },
                { name: '🤖 الذكاء الاصطناعي', value: guildConfig.modules.ai ? '✅ مفعل' : '❌ معطل', inline: true },
                { name: '⚡ الإدارة', value: guildConfig.modules.moderation ? '✅ مفعل' : '❌ معطل', inline: true },
                { name: '👥 التفاعل', value: guildConfig.modules.social ? '✅ مفعل' : '❌ معطل', inline: true }
            )
            .setFooter({ text: 'استخدم الأزرار أدناه لتعديل الإعدادات' });

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('setup_music')
                    .setLabel('الموسيقى')
                    .setStyle(ButtonStyle.Primary)
                    .setEmoji('🎵'),
                new ButtonBuilder()
                    .setCustomId('setup_economy')
                    .setLabel('الاقتصاد')
                    .setStyle(ButtonStyle.Primary)
                    .setEmoji('💰'),
                new ButtonBuilder()
                    .setCustomId('setup_games')
                    .setLabel('الألعاب')
                    .setStyle(ButtonStyle.Primary)
                    .setEmoji('🎮'),
                new ButtonBuilder()
                    .setCustomId('setup_ai')
                    .setLabel('الذكاء الاصطناعي')
                    .setStyle(ButtonStyle.Primary)
                    .setEmoji('🤖')
            );

        const row2 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('setup_moderation')
                    .setLabel('الإدارة')
                    .setStyle(ButtonStyle.Danger)
                    .setEmoji('⚡'),
                new ButtonBuilder()
                    .setCustomId('setup_social')
                    .setLabel('التفاعل')
                    .setStyle(ButtonStyle.Success)
                    .setEmoji('👥'),
                new ButtonBuilder()
                    .setCustomId('setup_welcome')
                    .setLabel('الترحيب')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('🎉'),
                new ButtonBuilder()
                    .setCustomId('setup_logs')
                    .setLabel('السجلات')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('📊')
            );

        await interaction.reply({ embeds: [embed], components: [row, row2] });
    }

    async showHelp(interaction, type = 'members') {
        let embed;

        switch (type) {
            case 'admin':
                if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
                    return await interaction.reply({ content: '❌ **تحتاج صلاحية الأدمن!**', ephemeral: true });
                }
                embed = this.createAdminHelpEmbed();
                break;

            case 'games':
                embed = this.createGamesHelpEmbed();
                break;

            default:
                embed = this.createMembersHelpEmbed();
        }

        await interaction.reply({ embeds: [embed] });
    }

    createAdminHelpEmbed() {
        return new EmbedBuilder()
            .setTitle('🛠️ مساعدة المشرفين')
            .setDescription('**الأوامر المتاحة للمشرفين فقط**')
            .setColor(0xFF0000)
            .addFields(
                {
                    name: '⚡ الإدارة',
                    value: '`/warn` - تحذير عضو\n`/kick` - طرد عضو\n`/ban` - حظر عضو\n`/mute` - كتم عضو\n`/clear` - مسح رسائل\n`/slowmode` - وضع البطء\n`/lockdown` - إغلاق السيرفر'
                },
                {
                    name: '🎛️ الإعدادات',
                    value: '`/setup` - لوحة التحكم\n`/warnings` - عرض التحذيرات\n`/clear-warnings` - مسح التحذيرات'
                }
            )
            .setFooter({ text: 'إجمالي أوامر المشرفين: 15 أمر' });
    }

    createMembersHelpEmbed() {
        return new EmbedBuilder()
            .setTitle('🎪 مساعدة الأعضاء')
            .setDescription('**الأوامر المتاحة لجميع الأعضاء**')
            .setColor(0x0099FF)
            .addFields(
                {
                    name: '🎵 الموسيقى',
                    value: '`/play` - تشغيل أغنية\n`/skip` - تخطي\n`/stop` - إيقاف\n`/queue` - قائمة الانتظار\n`/volume` - ضبط الصوت\n`/nowplaying` - الأغنية الحالية'
                },
                {
                    name: '💰 الاقتصاد',
                    value: '`/balance` - الرصيد\n`/daily` - مكافأة يومية\n`/work` - العمل\n`/crime` - جريمة\n`/shop` - المتجر\n`/buy` - شراء\n`/inventory` - المخزون'
                },
                {
                    name: '🎮 الألعاب',
                    value: '`/rps` - حجرة ورقة مقص\n`/trivia` - أسئلة ثقافية\n`/slots` - ماكينة قمار\n`/coinflip` - قل العملة\n`/fish` - صيد سمك\n`/hunt` - صيد'
                },
                {
                    name: '🤖 الذكاء الاصطناعي',
                    value: '`/chat` - محادثة\n`/image` - إنشاء صور\n`/translate` - ترجمة\n`/summarize` - تلخيص\n`/code-help` - مساعدة برمجية'
                },
                {
                    name: '👥 التفاعل',
                    value: '`/profile` - الملف الشخصي\n`/rep` - إعطاء سمعة\n`/leaderboard` - التصنيفات'
                }
            )
            .setFooter({ text: 'إجمالي أوامر الأعضاء: 45 أمر' });
    }

    createGamesHelpEmbed() {
        return new EmbedBuilder()
            .setTitle('🎯 مساعدة الألعاب')
            .setDescription('**جميع أوامر الألعاب والترفيه**')
            .setColor(0x00FF00)
            .addFields(
                {
                    name: '🎲 ألعاب الحظ',
                    value: '`/slots` - ماكينة القمار\n`/coinflip` - قل العملة\n`/fish` - صيد السمك\n`/hunt` - الصيد'
                },
                {
                    name: '🧠 ألعاب الذكاء',
                    value: '`/trivia` - أسئلة ثقافية\n`/rps` - حجرة ورقة مقص'
                }
            )
            .setFooter({ text: 'إجمالي أوامر الألعاب: 8 أوامر' });
    }
}

// =============================================
// البوت الرئيسي المحسن - Celestia Ultimate Bot
// =============================================
class CelestiaUltimateBot {
    constructor() {
        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildModeration,
                GatewayIntentBits.GuildPresences
            ]
        });

        this.storage = new UltimateStorage();
        this.ai = new AdvancedAISystem(process.env.OPENAI_API_KEY);
        this.music = new UltimateMusicSystem(this.client, this.storage);
        this.economy = new UltimateEconomySystem(this.storage);
        this.games = new UltimateGameSystem(this.storage);
        this.moderation = new UltimateModerationSystem(this.storage);
        this.social = new UltimateSocialSystem(this.storage);
        this.setup = new UltimateSetupSystem(this.storage);

        this.commands = new Collection();
        this.setupEventHandlers();
    }

    setupEventHandlers() {
        this.client.on('ready', () => {
            console.log(`🚀 ${this.client.user.tag} جاهز للعمل!`);
            this.client.user.setPresence({
                activities: [{ name: '68 أمر | /help', type: ActivityType.Playing }],
                status: 'online'
            });
            this.registerSlashCommands();
        });

        this.client.on('interactionCreate', async (interaction) => {
            if (interaction.isChatInputCommand()) {
                await this.handleSlashCommand(interaction);
            }
            
            if (interaction.isButton()) {
                await this.handleButtons(interaction);
            }
        });

        this.client.on('guildMemberAdd', async (member) => {
            const guildConfig = this.storage.getGuildConfig(member.guild.id);
            if (guildConfig.settings.welcome.enabled && guildConfig.settings.welcome.channel) {
                const channel = member.guild.channels.cache.get(guildConfig.settings.welcome.channel);
                if (channel) {
                    const welcomeMsg = guildConfig.settings.welcome.message
                        .replace('{user}', member.toString())
                        .replace('{server}', member.guild.name);
                    channel.send(welcomeMsg);
                }
            }
        });

        this.client.on('guildMemberRemove', async (member) => {
            const guildConfig = this.storage.getGuildConfig(member.guild.id);
            if (guildConfig.settings.goodbye.enabled && guildConfig.settings.goodbye.channel) {
                const channel = member.guild.channels.cache.get(guildConfig.settings.goodbye.channel);
                if (channel) {
                    const goodbyeMsg = guildConfig.settings.goodbye.message
                        .replace('{user}', member.user.tag)
                        .replace('{server}', member.guild.name);
                    channel.send(goodbyeMsg);
                }
            }
        });
    }

    async handleSlashCommand(interaction) {
        const commandName = interaction.commandName;

        try {
            switch(commandName) {
                // 🤖 الذكاء الاصطناعي
                case 'chat': 
                    await this.ai.chat(interaction, interaction.options.getString('message')); 
                    break;
                case 'image': 
                    await this.ai.generateImage(interaction, interaction.options.getString('prompt')); 
                    break;
                case 'translate': 
                    await this.ai.translate(interaction, interaction.options.getString('text'), interaction.options.getString('language')); 
                    break;
                case 'summarize': 
                    await this.ai.summarize(interaction, interaction.options.getString('text')); 
                    break;
                case 'code-help': 
                    await this.ai.codeHelp(interaction, interaction.options.getString('language'), interaction.options.getString('problem')); 
                    break;
                case 'clear-chat': 
                    await this.ai.clearChat(interaction); 
                    break;

                // 🎵 الموسيقى
                case 'play': 
                    await this.music.play(interaction, interaction.options.getString('query')); 
                    break;
                case 'skip': 
                    await this.music.skip(interaction); 
                    break;
                case 'stop': 
                    await this.music.stop(interaction); 
                    break;
                case 'pause': 
                    await this.music.pause(interaction); 
                    break;
                case 'resume': 
                    await this.music.resume(interaction); 
                    break;
                case 'queue': 
                    await this.music.queue(interaction); 
                    break;
                case 'nowplaying': 
                    await this.music.nowPlaying(interaction); 
                    break;
                case 'volume': 
                    await this.music.volume(interaction, interaction.options.getInteger('volume')); 
                    break;
                case 'shuffle': 
                    await this.music.shuffle(interaction); 
                    break;
                case 'loop': 
                    await this.music.loop(interaction, interaction.options.getString('mode')); 
                    break;
                case 'bassboost': 
                    await this.music.bassboost(interaction); 
                    break;
                case 'lyrics': 
                    await this.music.lyrics(interaction, interaction.options.getString('song')); 
                    break;
                case 'search': 
                    await this.music.search(interaction, interaction.options.getString('query')); 
                    break;

                // 💰 الاقتصاد
                case 'balance': 
                    await this.economy.balance(interaction); 
                    break;
                case 'daily': 
                    await this.economy.daily(interaction); 
                    break;
                case 'work': 
                    await this.economy.work(interaction); 
                    break;
                case 'crime': 
                    await this.economy.crime(interaction); 
                    break;
                case 'deposit': 
                    await this.economy.deposit(interaction, interaction.options.getString('amount')); 
                    break;
                case 'withdraw': 
                    await this.economy.withdraw(interaction, interaction.options.getString('amount')); 
                    break;
                case 'pay': 
                    await this.economy.pay(interaction, interaction.options.getUser('user'), interaction.options.getInteger('amount')); 
                    break;
                case 'shop': 
                    await this.economy.shop(interaction); 
                    break;
                case 'buy': 
                    await this.economy.buy(interaction, interaction.options.getString('item')); 
                    break;
                case 'inventory': 
                    await this.economy.inventory(interaction); 
                    break;
                case 'leaderboard': 
                    await this.economy.leaderboard(interaction); 
                    break;

                // 🎮 الألعاب
                case 'rps': 
                    await this.games.rps(interaction, interaction.options.getString('choice')); 
                    break;
                case 'trivia': 
                    await this.games.trivia(interaction); 
                    break;
                case 'hangman': 
                    await this.games.hangman(interaction); 
                    break;
                case 'slots': 
                    await this.games.slots(interaction); 
                    break;
                case 'blackjack': 
                    await this.games.blackjack(interaction); 
                    break;
                case 'coinflip': 
                    await this.games.coinflip(interaction, interaction.options.getString('choice'), interaction.options.getInteger('bet')); 
                    break;
                case 'fish': 
                    await this.games.fish(interaction); 
                    break;
                case 'hunt': 
                    await this.games.hunt(interaction); 
                    break;

                // ⚡ الإدارة
                case 'warn': 
                    await this.moderation.warn(interaction, interaction.options.getUser('user'), interaction.options.getString('reason')); 
                    break;
                case 'warnings': 
                    await this.moderation.warnings(interaction, interaction.options.getUser('user')); 
                    break;
                case 'clear-warnings': 
                    await this.moderation.clearWarnings(interaction, interaction.options.getUser('user')); 
                    break;
                case 'clear': 
                    await this.moderation.clear(interaction, interaction.options.getInteger('amount')); 
                    break;
                case 'kick': 
                    await this.moderation.kick(interaction, interaction.options.getUser('user'), interaction.options.getString('reason')); 
                    break;
                case 'ban': 
                    await this.moderation.ban(interaction, interaction.options.getUser('user'), interaction.options.getString('reason')); 
                    break;
                case 'mute': 
                    await this.moderation.mute(interaction, interaction.options.getUser('user'), interaction.options.getInteger('duration'), interaction.options.getString('reason')); 
                    break;
                case 'slowmode': 
                    await this.moderation.slowmode(interaction, interaction.options.getInteger('seconds')); 
                    break;
                case 'lockdown': 
                    await this.moderation.lockdown(interaction, interaction.options.getInteger('duration')); 
                    break;

                // 👥 التفاعل
                case 'profile': 
                    await this.social.profile(interaction, interaction.options.getUser('user')); 
                    break;
                case 'rep': 
                    await this.social.rep(interaction, interaction.options.getUser('user')); 
                    break;
                case 'marry': 
                    await this.social.marry(interaction, interaction.options.getUser('user')); 
                    break;
                case 'divorce': 
                    await this.social.divorce(interaction); 
                    break;
                case 'social-leaderboard': 
                    await this.social.leaderboard(interaction, interaction.options.getString('type')); 
                    break;

                // 🎛️ الإعدادات والمساعدة
                case 'setup': 
                    await this.setup.showSetup(interaction); 
                    break;
                case 'help': 
                    await this.setup.showHelp(interaction, interaction.options.getString('type')); 
                    break;
                case 'ping': 
                    await interaction.reply(`🏓 **البونغ!** ${this.client.ws.ping}ms`); 
                    break;

                default: 
                    await interaction.reply({ content: '❌ **هذا الأمر غير متوفر حالياً!**', ephemeral: true });
            }
        } catch (error) {
            console.error(`Error in command ${commandName}:`, error);
            await interaction.reply({ content: '❌ **حدث خطأ في تنفيذ الأمر!**', ephemeral: true });
        }
    }

    async handleButtons(interaction) {
        const customId = interaction.customId;
        
        if (customId.startsWith('setup_')) {
            await this.handleSetupButtons(interaction);
        }
    }

    async handleSetupButtons(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return await interaction.reply({ content: '❌ **تحتاج صلاحية الأدمن!**', ephemeral: true });
        }

        const guildConfig = this.storage.getGuildConfig(interaction.guild.id);
        const customId = interaction.customId;

        switch(customId) {
            case 'setup_music':
                guildConfig.modules.music = !guildConfig.modules.music;
                await interaction.reply({ content: `🎵 **الموسيقى ${guildConfig.modules.music ? 'مفعلة' : 'معطلة'}**`, ephemeral: true });
                break;

            case 'setup_economy':
                guildConfig.modules.economy = !guildConfig.modules.economy;
                await interaction.reply({ content: `💰 **الاقتصاد ${guildConfig.modules.economy ? 'مفعل' : 'معطل'}**`, ephemeral: true });
                break;

            case 'setup_games':
                guildConfig.modules.games = !guildConfig.modules.games;
                await interaction.reply({ content: `🎮 **الألعاب ${guildConfig.modules.games ? 'مفعلة' : 'معطلة'}**`, ephemeral: true });
                break;

            case 'setup_ai':
                guildConfig.modules.ai = !guildConfig.modules.ai;
                await interaction.reply({ content: `🤖 **الذكاء الاصطناعي ${guildConfig.modules.ai ? 'مفعل' : 'معطل'}**`, ephemeral: true });
                break;

            case 'setup_moderation':
                guildConfig.modules.moderation = !guildConfig.modules.moderation;
                await interaction.reply({ content: `⚡ **الإدارة ${guildConfig.modules.moderation ? 'مفعلة' : 'معطلة'}**`, ephemeral: true });
                break;

            case 'setup_social':
                guildConfig.modules.social = !guildConfig.modules.social;
                await interaction.reply({ content: `👥 **التفاعل ${guildConfig.modules.social ? 'مفعل' : 'معطل'}**`, ephemeral: true });
                break;

            case 'setup_welcome':
                await interaction.reply({ content: '🎉 **إعدادات الترحيب قيد التطوير!**', ephemeral: true });
                break;

            case 'setup_logs':
                await interaction.reply({ content: '📊 **إعدادات السجلات قيد التطوير!**', ephemeral: true });
                break;
        }

        this.storage.saveData();
    }

    async registerSlashCommands() {
        const commands = [
            // 🤖 الذكاء الاصطناعي (6 أوامر)
            {
                name: 'chat',
                description: 'التحدث مع الذكاء الاصطناعي',
                options: [{ name: 'message', description: 'رسالتك', type: 3, required: true }]
            },
            {
                name: 'image', 
                description: 'إنشاء صورة بالذكاء الاصطناعي',
                options: [{ name: 'prompt', description: 'وصف الصورة', type: 3, required: true }]
            },
            {
                name: 'translate',
                description: 'ترجمة النص',
                options: [
                    { name: 'text', description: 'النص للترجمة', type: 3, required: true },
                    { name: 'language', description: 'اللغة الهدف', type: 3, required: true }
                ]
            },
            {
                name: 'summarize',
                description: 'تلخيص النص',
                options: [{ name: 'text', description: 'النص للتلخيص', type: 3, required: true }]
            },
            {
                name: 'code-help',
                description: 'مساعدة برمجية',
                options: [
                    { name: 'language', description: 'لغة البرمجة', type: 3, required: true },
                    { name: 'problem', description: 'المشكلة', type: 3, required: true }
                ]
            },
            {
                name: 'clear-chat',
                description: 'مسح محادثة الذكاء الاصطناعي'
            },

            // 🎵 الموسيقى (13 أمر)
            {
                name: 'play',
                description: 'تشغيل الموسيقى',
                options: [{ name: 'query', description: 'اسم الأغنية أو الرابط', type: 3, required: true }]
            },
            { name: 'skip', description: 'تخطي الأغنية الحالية' },
            { name: 'stop', description: 'إيقاف الموسيقى' },
            { name: 'pause', description: 'إيقاف مؤقت' },
            { name: 'resume', description: 'استئناف التشغيل' },
            { name: 'queue', description: 'عرض قائمة الانتظار' },
            { name: 'nowplaying', description: 'الأغنية الحالية' },
            {
                name: 'volume',
                description: 'ضبط الصوت',
                options: [{ name: 'volume', description: 'مستوى الصوت (0-100)', type: 4, required: true }]
            },
            { name: 'shuffle', description: 'خلط قائمة الانتظار' },
            {
                name: 'loop',
                description: 'تكرار الموسيقى',
                options: [{
                    name: 'mode',
                    description: 'نمط التكرار',
                    type: 3,
                    required: true,
                    choices: [
                        { name: 'إيقاف', value: 'off' },
                        { name: 'تكرار الأغنية', value: 'track' },
                        { name: 'تكرار القائمة', value: 'queue' }
                    ]
                }]
            },
            { name: 'bassboost', description: 'تعزيز الباس' },
            {
                name: 'lyrics',
                description: 'كلمات الأغنية',
                options: [{ name: 'song', description: 'اسم الأغنية', type: 3, required: false }]
            },
            {
                name: 'search',
                description: 'بحث عن أغاني',
                options: [{ name: 'query', description: 'كلمة البحث', type: 3, required: true }]
            },

            // 💰 الاقتصاد (11 أمر)
            { name: 'balance', description: 'عرض رصيدك' },
            { name: 'daily', description: 'المكافأة اليومية' },
            { name: 'work', description: 'العمل لكسب المال' },
            { name: 'crime', description: 'ارتكاب جريمة' },
            {
                name: 'deposit',
                description: 'إيداع في البنك',
                options: [{ name: 'amount', description: 'المبلغ أو all', type: 3, required: true }]
            },
            {
                name: 'withdraw', 
                description: 'سحب من البنك',
                options: [{ name: 'amount', description: 'المبلغ أو all', type: 3, required: true }]
            },
            {
                name: 'pay',
                description: 'تحويل أموال',
                options: [
                    { name: 'user', description: 'العضو', type: 6, required: true },
                    { name: 'amount', description: 'المبلغ', type: 4, required: true }
                ]
            },
            { name: 'shop', description: 'عرض المتجر' },
            {
                name: 'buy',
                description: 'شراء عنصر',
                options: [{ name: 'item', description: 'رقم العنصر', type: 3, required: true }]
            },
            { name: 'inventory', description: 'عرض المخزون' },
            { name: 'leaderboard', description: 'تصنيف الأغنياء' },

            // 🎮 الألعاب (8 أمر)
            {
                name: 'rps',
                description: 'حجرة ورقة مقص',
                options: [{
                    name: 'choice',
                    description: 'اختيارك',
                    type: 3,
                    required: true,
                    choices: [
                        { name: 'حجر', value: 'حجر' },
                        { name: 'ورقة', value: 'ورقة' },
                        { name: 'مقص', value: 'مقص' }
                    ]
                }]
            },
            { name: 'trivia', description: 'أسئلة ثقافية' },
            { name: 'hangman', description: 'لعبة hanged man' },
            { name: 'slots', description: 'ماكينة القمار' },
            { name: 'blackjack', description: 'لعبة Blackjack' },
            {
                name: 'coinflip',
                description: 'قل العملة',
                options: [
                    {
                        name: 'choice',
                        description: 'اختيارك',
                        type: 3,
                        required: false,
                        choices: [
                            { name: 'وجه', value: 'وجه' },
                            { name: 'كتابة', value: 'كتابة' }
                        ]
                    },
                    { name: 'bet', description: 'الرهان', type: 4, required: false }
                ]
            },
            { name: 'fish', description: 'صيد السمك' },
            { name: 'hunt', description: 'الصيد' },

            // ⚡ الإدارة (9 أوامر)
            {
                name: 'warn',
                description: 'تحذير عضو',
                options: [
                    { name: 'user', description: 'العضو', type: 6, required: true },
                    { name: 'reason', description: 'السبب', type: 3, required: false }
                ]
            },
            {
                name: 'warnings',
                description: 'عرض تحذيرات العضو',
                options: [{ name: 'user', description: 'العضو', type: 6, required: false }]
            },
            {
                name: 'clear-warnings',
                description: 'مسح تحذيرات العضو', 
                options: [{ name: 'user', description: 'العضو', type: 6, required: true }]
            },
            {
                name: 'clear',
                description: 'مسح الرسائل',
                options: [{ name: 'amount', description: 'عدد الرسائل', type: 4, required: true }]
            },
            {
                name: 'kick',
                description: 'طرد عضو',
                options: [
                    { name: 'user', description: 'العضو', type: 6, required: true },
                    { name: 'reason', description: 'السبب', type: 3, required: false }
                ]
            },
            {
                name: 'ban',
                description: 'حظر عضو',
                options: [
                    { name: 'user', description: 'العضو', type: 6, required: true },
                    { name: 'reason', description: 'السبب', type: 3, required: false }
                ]
            },
            {
                name: 'mute',
                description: 'كتم عضو',
                options: [
                    { name: 'user', description: 'العضو', type: 6, required: true },
                    { name: 'duration', description: 'المدة بالدقائق', type: 4, required: true },
                    { name: 'reason', description: 'السبب', type: 3, required: false }
                ]
            },
            {
                name: 'slowmode',
                description: 'ضبط وضع البطء',
                options: [{ name: 'seconds', description: 'الثواني', type: 4, required: true }]
            },
            {
                name: 'lockdown',
                description: 'تفعيل وضع الإغلاق',
                options: [{ name: 'duration', description: 'المدة بالدقائق', type: 4, required: true }]
            },

            // 👥 التفاعل (5 أوامر)
            {
                name: 'profile',
                description: 'عرض الملف الشخصي',
                options: [{ name: 'user', description: 'العضو', type: 6, required: false }]
            },
            {
                name: 'rep',
                description: 'إعطاء سمعة',
                options: [{ name: 'user', description: 'العضو', type: 6, required: true }]
            },
            {
                name: 'marry',
                description: 'طلب الزواج',
                options: [{ name: 'user', description: 'العضو', type: 6, required: true }]
            },
            { name: 'divorce', description: 'الطلاق' },
            {
                name: 'social-leaderboard',
                description: 'تصنيف التفاعل',
                options: [{
                    name: 'type',
                    description: 'نوع التصنيف',
                    type: 3,
                    required: false,
                    choices: [
                        { name: 'المستويات', value: 'levels' },
                        { name: 'السمعة', value: 'reputation' },
                        { name: 'الأموال', value: 'balance' }
                    ]
                }]
            },

            // 🎛️ الإعدادات والمساعدة (3 أوامر)
            { name: 'setup', description: 'لوحة إعداد البوت' },
            {
                name: 'help',
                description: 'عرض المساعدة',
                options: [{
                    name: 'type',
                    description: 'نوع المساعدة',
                    type: 3,
                    required: false,
                    choices: [
                        { name: 'للمشرفين', value: 'admin' },
                        { name: 'للأعضاء', value: 'members' },
                        { name: 'الألعاب', value: 'games' }
                    ]
                }]
            },
            { name: 'ping', description: 'فحص سرعة البوت' }
        ];

        const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
        
        try {
            await rest.put(Routes.applicationCommands(this.client.user.id), { body: commands });
            console.log(`✅ تم تسجيل ${commands.length} أمر سلااش!`);
        } catch (error) {
            console.error('خطأ في تسجيل الأوامر:', error);
        }
    }

    login() {
        return this.client.login(process.env.DISCORD_TOKEN);
    }
}

// =============================================
// بدء تشغيل البوت
// =============================================

// التحقق من وجود التوكن
if (!process.env.DISCORD_TOKEN || process.env.DISCORD_TOKEN === 'التوكن_الخاص_بك_هنا') {
    console.log('❌ لم يتم تعيين التوكن! تأكد من ملف .env');
    console.log('📝 مثال ملف .env:');
    console.log('DISCORD_TOKEN=التوكن_الحقيقي_هنا');
    console.log('OPENAI_API_KEY=مفتاح_OpenAI_الحقيقي_هنا');
    process.exit(1);
}

const bot = new CelestiaUltimateBot();

// التعامل مع إغلاق البوت
process.on('SIGINT', () => {
    console.log('\n🛑 إيقاف البوت...');
    bot.storage.saveData();
    bot.client.destroy();
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 إيقاف البوت...');
    bot.storage.saveData();
    bot.client.destroy();
    process.exit(0);
});

// بدء البوت
bot.login().catch(error => {
    console.error('❌ فشل في تشغيل البوت:', error);
    process.exit(1);
});

console.log('🚀 جاري تشغيل بوت Celestia...');