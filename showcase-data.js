window.SHOWCASE_DATA = {
  "generated_at": "2026-04-08T17:35:50",
  "architecture": {
    "name": "MiniMind-3",
    "type": "Decoder-only Transformer",
    "summary": {
      "parameter_count": 63912192,
      "parameter_count_millions": 63.91,
      "num_hidden_layers": 8,
      "hidden_size": 768,
      "intermediate_size": 2432,
      "num_attention_heads": 8,
      "num_key_value_heads": 4,
      "head_dim": 96,
      "vocab_size": 6400,
      "max_position_embeddings": 32768,
      "rope_theta": 1000000.0,
      "dtype": "float16",
      "hidden_act": "silu",
      "rms_norm_eps": 1e-06,
      "tie_word_embeddings": true
    },
    "stack": [
      {
        "name": "Tokenizer + Chat Template",
        "detail": "BPE tokenizer, 6400 vocab, chat template ready"
      },
      {
        "name": "Token Embedding",
        "detail": "6400 x 768",
        "params": 4915200
      },
      {
        "name": "Transformer Blocks x 8",
        "detail": "RMSNorm -> GQA Attention -> RMSNorm -> SwiGLU MLP",
        "params": 58996224
      },
      {
        "name": "Final RMSNorm",
        "detail": "epsilon=1e-06",
        "params": 768
      },
      {
        "name": "LM Head",
        "detail": "Tied with token embedding",
        "params": 0
      }
    ],
    "modules": [
      {
        "section": "Attention",
        "items": [
          {
            "name": "q_proj",
            "shape": "768 x 768",
            "params": 589824
          },
          {
            "name": "k_proj",
            "shape": "768 x 384",
            "params": 294912
          },
          {
            "name": "v_proj",
            "shape": "768 x 384",
            "params": 294912
          },
          {
            "name": "o_proj",
            "shape": "768 x 768",
            "params": 589824
          },
          {
            "name": "q_norm",
            "shape": "96",
            "params": 96
          },
          {
            "name": "k_norm",
            "shape": "96",
            "params": 96
          }
        ],
        "total": 1769664
      },
      {
        "section": "MLP",
        "items": [
          {
            "name": "gate_proj",
            "shape": "768 x 2432",
            "params": 1867776
          },
          {
            "name": "up_proj",
            "shape": "768 x 2432",
            "params": 1867776
          },
          {
            "name": "down_proj",
            "shape": "2432 x 768",
            "params": 1867776
          }
        ],
        "total": 5603328
      },
      {
        "section": "Norms",
        "items": [
          {
            "name": "input_layernorm",
            "shape": "768",
            "params": 768
          },
          {
            "name": "post_attention_layernorm",
            "shape": "768",
            "params": 768
          },
          {
            "name": "final_norm",
            "shape": "768",
            "params": 768
          }
        ],
        "total": 2304
      }
    ],
    "notes": [
      "采用 GQA：8 个 Query 头，4 个 Key/Value 头，head_dim=96。",
      "位置编码使用 RoPE，theta=1e6，最大上下文窗口 32768。",
      "激活函数为 SiLU，前馈层采用门控结构（SwiGLU 风格 gate/up/down 三投影）。",
      "词嵌入与 LM Head 权重绑定，因此输出头不额外引入独立参数。"
    ]
  },
  "experiments": {
    "kv_cache": {
      "meta": {
        "title": "KV Cache 基准测试",
        "created_at": "2026-04-08 07:12:57",
        "prompt_tokens": 1155,
        "benchmark_runs": 3,
        "warmup_runs": 1
      },
      "highlights": [
        {
          "label": "最大加速比",
          "value": "9.5x"
        },
        {
          "label": "最长输出长度",
          "value": "2048 tokens"
        }
      ],
      "summary": [
        {
          "output_length": 256,
          "speedup": 2.32,
          "no_cache_ttft_ms": 16.64,
          "cache_ttft_ms": 18.73,
          "no_cache_latency_ms": 3353.91,
          "cache_latency_ms": 1444.75,
          "no_cache_tokens_per_sec": 76.33,
          "cache_tokens_per_sec": 177.19
        },
        {
          "output_length": 512,
          "speedup": 2.14,
          "no_cache_ttft_ms": 17.49,
          "cache_ttft_ms": 19.09,
          "no_cache_latency_ms": 6410.9,
          "cache_latency_ms": 2999.53,
          "no_cache_tokens_per_sec": 69.97,
          "cache_tokens_per_sec": 170.7
        },
        {
          "output_length": 1024,
          "speedup": 2.16,
          "no_cache_ttft_ms": 17.46,
          "cache_ttft_ms": 18.39,
          "no_cache_latency_ms": 10798.79,
          "cache_latency_ms": 5007.48,
          "no_cache_tokens_per_sec": 66.43,
          "cache_tokens_per_sec": 176.7
        },
        {
          "output_length": 2048,
          "speedup": 9.5,
          "no_cache_ttft_ms": 18.21,
          "cache_ttft_ms": 21.08,
          "no_cache_latency_ms": 35039.16,
          "cache_latency_ms": 3686.61,
          "no_cache_tokens_per_sec": 50.97,
          "cache_tokens_per_sec": 176.31
        }
      ]
    },
    "sampling": {
      "meta": {
        "title": "采样策略对比",
        "created_at": "2026-04-08 07:18:30",
        "repeats": 2,
        "prompt": "请写一段关于春天和代码的短文,不少于300字。"
      },
      "rows": [
        {
          "label": "Greedy (T=0)",
          "temperature": 0.0,
          "top_p": 1.0,
          "top_k": 0,
          "max_new_tokens": 128,
          "avg_completion_tokens": 128,
          "avg_latency_ms": 800.93,
          "avg_tokens_per_sec": 164.47,
          "avg_unique_token_ratio": 0.664,
          "avg_repetition_rate": 0.016,
          "cross_run_consistency": 1.0,
          "samples": [
            {
              "run": 1,
              "content": "春天，这个季节总是以它独有的魅力吸引着人们。它以一种温柔而充满生机的姿态，向世界展示着生命的奇迹。春天，是大自然最温柔的季节，它以它独有的方式，唤醒沉睡的大地，让万物复苏，生机勃勃。\n\n在春天的早晨，阳光透过树叶的缝隙，洒在大地上，给万物披上了一层金色的外衣。鸟儿在枝头欢快",
              "completion_tokens": 128,
              "total_latency_ms": 935.8,
              "tokens_per_sec": 136.78,
              "unique_token_ratio": 0.6640625,
              "repetition_rate": 0.015873015873015872
            },
            {
              "run": 2,
              "content": "春天，这个季节总是以它独有的魅力吸引着人们。它以一种温柔而充满生机的姿态，向世界展示着生命的奇迹。春天，是大自然最温柔的季节，它以它独有的方式，唤醒沉睡的大地，让万物复苏，生机勃勃。\n\n在春天的早晨，阳光透过树叶的缝隙，洒在大地上，给万物披上了一层金色的外衣。鸟儿在枝头欢快",
              "completion_tokens": 128,
              "total_latency_ms": 666.07,
              "tokens_per_sec": 192.17,
              "unique_token_ratio": 0.6640625,
              "repetition_rate": 0.015873015873015872
            }
          ],
          "sample_excerpt": "春天，这个季节总是以它独有的魅力吸引着人们。它以一种温柔而充满生机的姿态，向世界展示着生命的奇迹。春天，是大自然最温柔的季节，它以它独有的方式，唤醒沉睡的大地，让万物复苏，生机勃勃。\n\n在春天的早晨，阳光透过树叶的缝隙，洒在大地上，给万物披上了一层金色的外衣。鸟儿在枝头欢快"
        },
        {
          "label": "平衡采样",
          "temperature": 0.7,
          "top_p": 0.9,
          "top_k": 50,
          "max_new_tokens": 128,
          "avg_completion_tokens": 128,
          "avg_latency_ms": 793.48,
          "avg_tokens_per_sec": 162.16,
          "avg_unique_token_ratio": 0.658,
          "avg_repetition_rate": 0.062,
          "cross_run_consistency": 0.5,
          "samples": [
            {
              "run": 1,
              "content": "春天，这个季节总是以它独有的魅力吸引着每一个人。它不仅带来了生机与希望，更带来了希望与新生的开始。在春天的诗篇中，我们仿佛能听到大自然最细腻的呼吸，感受生命的轮回。在这片充满生机与希望的土地上，每一处细节都蕴含着独特的美。\n\n春天的阳光，是大自然最温柔的拥抱。当第一缕温暖的阳光穿透云层，洒在大地上，万物重新�",
              "completion_tokens": 128,
              "total_latency_ms": 735.95,
              "tokens_per_sec": 173.92,
              "unique_token_ratio": 0.7,
              "repetition_rate": 0.03125
            },
            {
              "run": 2,
              "content": "春天，这个充满生机与希望的季节，总是以它独有的方式，唤醒沉睡的大地，唤醒沉睡的大地。在这诗意的语言中，我们仿佛能感受到春天的生机与活力，每一刻都充满了对生活的热爱与对未来的憧憬。\n\n在春天的诗篇中，代码如同大自然的调色盘，将春天的色彩调色盘上升至天际。每一棵树的枝叶，都是春天的见证，每一片�",
              "completion_tokens": 128,
              "total_latency_ms": 851.01,
              "tokens_per_sec": 150.41,
              "unique_token_ratio": 0.6153846153846154,
              "repetition_rate": 0.09375
            }
          ],
          "sample_excerpt": "春天，这个季节总是以它独有的魅力吸引着每一个人。它不仅带来了生机与希望，更带来了希望与新生的开始。在春天的诗篇中，我们仿佛能听到大自然最细腻的呼吸，感受生命的轮回。在这片充满生机与希望的土地上，每一处细节都蕴含着独特的美。\n\n春天的阳光，是大自然最温柔的拥抱。当第一缕温暖的阳光穿透云层，洒在大地上，万物重新�"
        },
        {
          "label": "高创造性采样",
          "temperature": 1.0,
          "top_p": 0.95,
          "top_k": 80,
          "max_new_tokens": 128,
          "avg_completion_tokens": 128,
          "avg_latency_ms": 807.26,
          "avg_tokens_per_sec": 158.57,
          "avg_unique_token_ratio": 0.637,
          "avg_repetition_rate": 0.036,
          "cross_run_consistency": 0.5,
          "samples": [
            {
              "run": 1,
              "content": "春天，这个季节总是充满了生机与希望。当冬日的寒风开始减弱，大地被一片沉甸甸的寒冷所覆盖，人们的心中却充满了对未来的憧憬与对过去的怀念。这个时候，程序员们开始怀着对未来的憧憬，对代码的每一次展示都充满了期待与惊喜。\n\n代码开始以一轮循环的形式输出，每一次运行都会产生一个指令。程序员们首先启动程序，程序员在程序的主循环中，对",
              "completion_tokens": 128,
              "total_latency_ms": 813.07,
              "tokens_per_sec": 157.43,
              "unique_token_ratio": 0.6015625,
              "repetition_rate": 0.07142857142857142
            },
            {
              "run": 2,
              "content": "春天，是大自然的调温，是万物复苏的季节。在这季节里，我们仿佛穿越了时间的长河，来到了一个温柔而宁静的世界。在这个时候，你可以开始新的一件事情，比如漫步在花园里，品尝到新鲜的春季水果，或者参与园艺工作，与植物互动，让春天的花园更加生机勃勃。这样的场景充满了对新开始的期待，充满了无限的可能。\n\nPython代码，我使用JavaScript来模拟这个过程。首先，创建一个基本的数组：\n\n",
              "completion_tokens": 128,
              "total_latency_ms": 801.44,
              "tokens_per_sec": 159.71,
              "unique_token_ratio": 0.671875,
              "repetition_rate": 0.0
            }
          ],
          "sample_excerpt": "春天，这个季节总是充满了生机与希望。当冬日的寒风开始减弱，大地被一片沉甸甸的寒冷所覆盖，人们的心中却充满了对未来的憧憬与对过去的怀念。这个时候，程序员们开始怀着对未来的憧憬，对代码的每一次展示都充满了期待与惊喜。\n\n代码开始以一轮循环的形式输出，每一次运行都会产生一个指令。程序员们首先启动程序，程序员在程序的主循环中，..."
        }
      ]
    },
    "context_length": {
      "meta": {
        "title": "上下文长度基准测试",
        "created_at": "2026-04-08 07:20:43",
        "max_new_tokens": 16,
        "benchmark_runs": 3
      },
      "highlights": [
        {
          "label": "最大 Prefill",
          "value": "20.92 ms"
        },
        {
          "label": "最高显存",
          "value": "197.54 MB"
        }
      ],
      "rows": [
        {
          "input_length": 128,
          "avg_prefill_latency_ms": 10.72,
          "avg_decode_latency_ms": 89.08,
          "avg_ttft_ms": 10.72,
          "avg_total_latency_ms": 99.81,
          "avg_tokens_per_sec": 160.89,
          "avg_completion_tokens": 16,
          "avg_prompt_tokens": 145,
          "avg_gpu_memory_mb": 135.04
        },
        {
          "input_length": 1024,
          "avg_prefill_latency_ms": 14.58,
          "avg_decode_latency_ms": 91.98,
          "avg_ttft_ms": 14.58,
          "avg_total_latency_ms": 106.56,
          "avg_tokens_per_sec": 151.37,
          "avg_completion_tokens": 16,
          "avg_prompt_tokens": 1041,
          "avg_gpu_memory_mb": 163.66
        },
        {
          "input_length": 2048,
          "avg_prefill_latency_ms": 20.92,
          "avg_decode_latency_ms": 85.92,
          "avg_ttft_ms": 20.92,
          "avg_total_latency_ms": 106.84,
          "avg_tokens_per_sec": 150.05,
          "avg_completion_tokens": 16,
          "avg_prompt_tokens": 2065,
          "avg_gpu_memory_mb": 197.54
        }
      ]
    }
  }
};
